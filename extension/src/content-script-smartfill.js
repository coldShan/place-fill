(function (rootScope) {
  "use strict";

  const MAX_RECOMMENDATION_ITEMS = 10;

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildRecommendationItems(fieldKey, favoriteProfiles) {
    if (!fieldKey || !Array.isArray(favoriteProfiles)) return [];
    return favoriteProfiles
      .map(function (entry) {
        const profile = entry && entry.profile && typeof entry.profile === "object" ? entry.profile : null;
        const primaryText = profile && typeof profile[fieldKey] === "string" ? profile[fieldKey].trim() : "";
        if (!primaryText) return null;
        const context = [profile.fullName, profile.companyName].map(function (value) {
          return typeof value === "string" ? value.trim() : "";
        }).filter(Boolean);
        return {
          id: String(entry && entry.id ? entry.id : ""),
          noteText: typeof entry.note === "string" ? entry.note.trim() : "",
          primaryText,
          secondaryText: context.join(" / ")
        };
      })
      .filter(Boolean)
      .slice(0, MAX_RECOMMENDATION_ITEMS);
  }

  function createContentScriptSmartFillController(options) {
    const opts = options || {};
    const editableTargetApi = opts.editableTargetApi;
    const iconAssetsApi = opts.iconAssetsApi;
    const smartFillApi = opts.smartFillApi;
    const doc = opts.document;
    const win = opts.window;
    const shadowMountApi = opts.shadowMountApi || rootScope.ChromeTestDataShadowMount || null;
    const getFieldValue = typeof opts.getFieldValue === "function" ? opts.getFieldValue : function () { return ""; };
    const getCurrentScope = typeof opts.getCurrentScope === "function" ? opts.getCurrentScope : function () { return ""; };
    const isEnabled = typeof opts.isEnabled === "function" ? opts.isEnabled : function () { return true; };
    const listRecommendedProfiles = typeof opts.listRecommendedProfiles === "function" ? opts.listRecommendedProfiles : function () { return Promise.resolve([]); };
    const onAddCurrentPageToFavorites = typeof opts.onAddCurrentPageToFavorites === "function" ? opts.onAddCurrentPageToFavorites : function () {};
    const onFieldFilled = typeof opts.onFieldFilled === "function" ? opts.onFieldFilled : function () {};
    const FOCUS_RING_FADE_OUT_MS = 120;

    let smartButton = null;
    // Shadow DOM 宿主；页面级事件的 target 会被重定向到它
    let smartHost = null;
    let activeSmartTarget = null;
    let activeSmartFieldKey = null;
    let lastContextTarget = null;
    let focusTargetClearTimer = null;
    let focusTargetClearTarget = null;
    let fillInProgress = false;
    let recommendationItems = [];
    let recommendationRequestId = 0;
    let preserveFocusOut = false;
    let preserveFocusOutTimer = null;

    function isTransparentColor(value) {
      return !value || value === "transparent" || value === "rgba(0, 0, 0, 0)";
    }

    function resolveFocusTargetSurfaceColor(target) {
      let node = target;
      while (node && node.nodeType === 1) {
        try {
          const backgroundColor = win.getComputedStyle(node).backgroundColor;
          if (!isTransparentColor(backgroundColor)) return backgroundColor;
        } catch (_) {
          break;
        }
        node = node.parentElement;
      }
      return "rgba(255, 255, 255, 0.98)";
    }

    function clearFocusTargetMarker(target) {
      if (!target || typeof target.removeAttribute !== "function") return;
      if (target.style && typeof target.style.removeProperty === "function") {
        target.style.removeProperty("--ctdp-focus-radius");
        target.style.removeProperty("--ctdp-smartfocus-surface");
      }
      target.removeAttribute("data-ctdp-smartfocus-visible");
      target.removeAttribute("data-ctdp-smartfocus-target");
    }

    function cancelFocusTargetMarkerClear(nextTarget) {
      if (!focusTargetClearTimer) return;
      win.clearTimeout(focusTargetClearTimer);
      if (focusTargetClearTarget && focusTargetClearTarget !== nextTarget) clearFocusTargetMarker(focusTargetClearTarget);
      focusTargetClearTimer = null;
      focusTargetClearTarget = null;
    }

    function scheduleFocusTargetMarkerClear(target) {
      cancelFocusTargetMarkerClear(target);
      if (!target) return;
      focusTargetClearTarget = target;
      focusTargetClearTimer = win.setTimeout(function () {
        if (target.getAttribute && target.getAttribute("data-ctdp-smartfocus-visible") === "true" && activeSmartTarget === target) return;
        clearFocusTargetMarker(target);
        focusTargetClearTimer = null;
        focusTargetClearTarget = null;
      }, FOCUS_RING_FADE_OUT_MS);
    }

    function resolveFocusTargetRadius(target) {
      if (!target || !win || typeof win.getComputedStyle !== "function") return "14px";
      try {
        return win.getComputedStyle(target).borderRadius || "14px";
      } catch (_) {
        return "14px";
      }
    }

    function syncFocusTargetMarker(target) {
      cancelFocusTargetMarkerClear(target);
      if (activeSmartTarget && activeSmartTarget !== target) clearFocusTargetMarker(activeSmartTarget);
      if (!target || typeof target.setAttribute !== "function") return;
      if (target.style && typeof target.style.setProperty === "function") {
        target.style.setProperty("--ctdp-focus-radius", resolveFocusTargetRadius(target));
        target.style.setProperty("--ctdp-smartfocus-surface", resolveFocusTargetSurfaceColor(target));
      }
      target.setAttribute("data-ctdp-smartfocus-target", "true");
      target.setAttribute("data-ctdp-smartfocus-visible", "true");
    }

    function renderAddFavoriteTriggerMarkup() {
      const label = "添加到常用";
      return [
        '<button class="ctdp-smartfill-favorite-trigger" type="button" data-role="smart-fill-add-favorite" aria-label="' + label + '" title="' + label + '">',
        '  ' + iconAssetsApi.renderIconMarkup("star", "ctdp-smartfill-favorite-icon", label),
        "</button>"
      ].join("");
    }

    function renderRecommendationPanelMarkup() {
      if (!recommendationItems.length) return "";
      return [
        '<section class="ctdp-smartfill-recommend-panel" data-role="smart-fill-recommend-panel" aria-label="常用数据">',
        '  <div class="ctdp-smartfill-recommend-title">常用数据</div>',
        '  <div class="ctdp-smartfill-recommend-list" data-role="smart-fill-recommend-list">',
        recommendationItems.map(function (item) {
          const noteAttributes = item.noteText
            ? ' data-note="' + escapeHtml(item.noteText) + '" aria-describedby="ctdp-smartfill-note-popover"'
            : "";
          return [
            '<button class="ctdp-smartfill-recommend-item" type="button" data-role="smart-fill-recommend-item" data-id="' + escapeHtml(item.id) + '"' + noteAttributes + ' aria-label="填充常用数据">',
            '  <span class="ctdp-smartfill-recommend-item-primary">' + escapeHtml(item.primaryText) + "</span>",
            item.secondaryText ? '  <span class="ctdp-smartfill-recommend-item-secondary">' + escapeHtml(item.secondaryText) + "</span>" : "",
            "</button>"
          ].join("");
        }).join(""),
        "  </div>",
        "</section>",
        '<div class="ctdp-smartfill-note-popover" id="ctdp-smartfill-note-popover" role="tooltip" data-recommend-note-popover hidden></div>'
      ].join("");
    }

    function hideRecommendationNotePopover() {
      const popover = smartButton && smartButton.querySelector("[data-recommend-note-popover]");
      if (popover) popover.hidden = true;
    }

    function showRecommendationNotePopover(trigger) {
      const popover = smartButton && smartButton.querySelector("[data-recommend-note-popover]");
      const note = trigger && trigger.getAttribute("data-note");
      if (!popover || !note) return;
      popover.textContent = note;
      popover.hidden = false;
      const triggerRect = trigger.getBoundingClientRect();
      const rootRect = smartButton.getBoundingClientRect();
      const left = Math.max(8, Math.min(triggerRect.left, win.innerWidth - popover.offsetWidth - 8));
      const above = triggerRect.top - popover.offsetHeight - 8;
      popover.style.left = left - rootRect.left + "px";
      popover.style.top = (above >= 8 ? above : triggerRect.bottom + 8) - rootRect.top + "px";
    }

    function renderSmartFillMenuMarkup(primaryFieldKey) {
      const triggerLabel = primaryFieldKey ? smartFillApi.formatSmartFillButtonLabel(primaryFieldKey) : "选择测试数据类型";
      const triggerIconName = primaryFieldKey ? smartFillApi.getFieldIconName(primaryFieldKey) : iconAssetsApi.PRIMARY_LOGO_ICON;
      return [
        '<button class="ctdp-smartfill-trigger" type="button" data-role="smart-fill-trigger" aria-label="' + triggerLabel + '" title="' + triggerLabel + '">',
        "  " + iconAssetsApi.renderIconMarkup(triggerIconName, "ctdp-smartfill-icon", triggerLabel),
        "</button>",
        '<div class="ctdp-smartfill-menu" data-role="smart-fill-menu">',
        renderAddFavoriteTriggerMarkup(),
        "</div>",
        renderRecommendationPanelMarkup()
      ].join("");
    }

    function setSmartButtonPosition(target) {
      if (!smartButton || !target || typeof target.getBoundingClientRect !== "function") return;
      const rect = target.getBoundingClientRect();
      const scrollX = win.pageXOffset || 0;
      const scrollY = win.pageYOffset || 0;
      const buttonWidth = smartButton.children[0].offsetWidth || 42;
      const buttonHeight = smartButton.children[0].offsetHeight || 42;
      const viewportWidth = win.innerWidth || doc.documentElement.clientWidth || 0;
      const viewportHeight = win.innerHeight || doc.documentElement.clientHeight || 0;
      const left = Math.min(Math.max(rect.right + 10, 8), Math.max(viewportWidth - buttonWidth - 8, 8));
      const top = Math.min(Math.max(rect.top + rect.height / 2 - buttonHeight / 2, 8), Math.max(viewportHeight - buttonHeight - 8, 8));

      smartButton.style.left = left + scrollX + "px";
      smartButton.style.top = top + scrollY + "px";
    }

    function scheduleSmartButtonPosition() {
      if (!smartButton || !activeSmartTarget || smartButton.hidden) return;
      win.requestAnimationFrame(function () {
        setSmartButtonPosition(activeSmartTarget);
      });
    }

    function renderSmartButton() {
      if (!smartButton) return;
      smartButton.innerHTML = renderSmartFillMenuMarkup(activeSmartFieldKey);
      scheduleSmartButtonPosition();
    }

    function hideFocusTargetMarker() {
      if (!activeSmartTarget || typeof activeSmartTarget.removeAttribute !== "function") return;
      activeSmartTarget.removeAttribute("data-ctdp-smartfocus-visible");
      scheduleFocusTargetMarkerClear(activeSmartTarget);
    }

    function holdFocusOutSync() {
      preserveFocusOut = true;
      if (preserveFocusOutTimer) win.clearTimeout(preserveFocusOutTimer);
      preserveFocusOutTimer = win.setTimeout(function () {
        preserveFocusOut = false;
        preserveFocusOutTimer = null;
      }, 180);
    }

    function hideSmartButton() {
      if (!smartButton) return;
      recommendationRequestId += 1;
      recommendationItems = [];
      smartButton.hidden = true;
      smartButton.setAttribute("data-visible", "false");
      hideFocusTargetMarker();
      activeSmartTarget = null;
      activeSmartFieldKey = null;
    }

    async function refreshRecommendationItems(target, fieldKey) {
      const requestId = recommendationRequestId + 1;
      recommendationRequestId = requestId;
      let favorites;
      try {
        favorites = await listRecommendedProfiles(getCurrentScope());
      } catch (_) {
        return;
      }
      if (requestId !== recommendationRequestId || activeSmartTarget !== target || activeSmartFieldKey !== fieldKey) return;
      recommendationItems = buildRecommendationItems(fieldKey, favorites);
      renderSmartButton();
    }

    function showSmartButton(target, fieldKey, showRecommendations) {
      if (!smartButton || !target) return;
      if (!fieldKey || !smartFillApi.getSupportedFieldKeys().includes(fieldKey)) {
        hideSmartButton();
        return;
      }
      if (activeSmartTarget && activeSmartTarget !== target) clearFocusTargetMarker(activeSmartTarget);
      activeSmartTarget = target;
      activeSmartFieldKey = fieldKey;
      recommendationItems = [];
      recommendationRequestId += 1;
      smartButton.hidden = false;
      smartButton.setAttribute("data-visible", "true");
      syncFocusTargetMarker(target);
      renderSmartButton();
      smartButton.setAttribute("aria-label", fieldKey ? "智能填充" + smartFillApi.formatSmartFillButtonLabel(fieldKey) : "选择测试数据类型");
      smartButton.title = fieldKey ? smartFillApi.formatSmartFillButtonLabel(fieldKey) : "选择测试数据类型";
      scheduleSmartButtonPosition();
      if (showRecommendations !== false) refreshRecommendationItems(target, fieldKey);
    }

    function fillCurrentTargetValue(value) {
      if (!isEnabled()) {
        hideSmartButton();
        return;
      }
      const target = editableTargetApi.findEditableTarget(activeSmartTarget) || editableTargetApi.findEditableTarget(doc.activeElement);
      if (!target || typeof value !== "string") return;
      fillInProgress = true;
      editableTargetApi.fillEditableTarget(target, value);
      fillInProgress = false;
      showSmartButton(target, smartFillApi.inferFieldKeyForSmartFill(target) || activeSmartFieldKey, false);
    }

    function fillCurrentTarget(fieldKey) {
      const value = getFieldValue(fieldKey);
      if (!fieldKey || typeof value !== "string") return;
      fillCurrentTargetValue(value);
      onFieldFilled(fieldKey);
    }

    function fillRecommendedValue(id) {
      const item = recommendationItems.find(function (entry) { return entry.id === id; });
      if (!item) return;
      fillCurrentTargetValue(item.primaryText);
    }

    function fillTarget(target, fieldKey) {
      if (!isEnabled()) {
        hideSmartButton();
        return;
      }
      if (!fieldKey) {
        hideSmartButton();
        return;
      }
      const editableTarget = editableTargetApi.findEditableTarget(target);
      const value = getFieldValue(fieldKey);
      if (!editableTarget || !fieldKey || typeof value !== "string") return;
      activeSmartTarget = editableTarget;
      activeSmartFieldKey = fieldKey;
      fillCurrentTargetValue(value);
      onFieldFilled(fieldKey);
    }

    function syncTarget(target) {
      if (fillInProgress) return;
      if (!isEnabled()) {
        hideSmartButton();
        return;
      }
      const editableTarget = editableTargetApi.findEditableTarget(target);
      if (!editableTarget) {
        hideSmartButton();
        return;
      }
      const fieldKey = smartFillApi.inferFieldKeyForSmartFill(editableTarget);
      if (!fieldKey) {
        hideSmartButton();
        return;
      }
      showSmartButton(editableTarget, fieldKey);
    }

    function resolveManualOverrideTarget() {
      const target = editableTargetApi.findEditableTarget(lastContextTarget);
      if (target && target.isConnected !== false) return target;
      return editableTargetApi.findEditableTarget(doc.activeElement);
    }

    function setContextTarget(target) {
      lastContextTarget = editableTargetApi.findEditableTarget(target);
    }

    function refreshPosition() {
      if (activeSmartTarget && smartButton && !smartButton.hidden) scheduleSmartButtonPosition();
    }

    function isInteractionTarget(node) {
      if (!smartButton || !node) return false;
      if (smartHost && node === smartHost) return true;
      return typeof smartButton.contains === "function" && smartButton.contains(node);
    }

    function handleDocumentPointerDown(target) {
      if (!smartButton || smartButton.hidden || isInteractionTarget(target)) return;
      const editableTarget = editableTargetApi.findEditableTarget(target);
      if (editableTarget === activeSmartTarget) return;
      const focusedTarget = activeSmartTarget;
      hideSmartButton();
      if (focusedTarget === doc.activeElement && typeof focusedTarget.blur === "function") focusedTarget.blur();
    }

    function mount() {
      if (smartButton || !doc || !doc.documentElement) return;
      smartButton = doc.createElement("div");
      smartButton.className = "ctdp-smartfill";
      smartButton.hidden = true;
      smartButton.setAttribute("data-visible", "false");
      smartButton.setAttribute("aria-label", "智能填充当前字段");
      const shadowMount = shadowMountApi && typeof shadowMountApi.createShadowMount === "function"
        ? shadowMountApi.createShadowMount(doc, { kind: "smartfill" })
        : null;
      if (shadowMount) {
        shadowMount.root.appendChild(smartButton);
        smartHost = shadowMount.host;
      } else {
        doc.documentElement.appendChild(smartButton);
        smartHost = smartButton;
      }

      smartButton.addEventListener("mousedown", function (event) {
        if (event.target.closest("[data-role]")) {
          holdFocusOutSync();
          event.preventDefault();
        }
      });

      smartButton.addEventListener("mouseover", function (event) {
        const trigger = event.target.closest('[data-role="smart-fill-recommend-item"]');
        if (trigger) showRecommendationNotePopover(trigger);
      });

      smartButton.addEventListener("mouseout", function (event) {
        const trigger = event.target.closest('[data-role="smart-fill-recommend-item"]');
        if (trigger && !trigger.contains(event.relatedTarget)) hideRecommendationNotePopover();
      });

      smartButton.addEventListener("focusin", function (event) {
        const trigger = event.target.closest('[data-role="smart-fill-recommend-item"]');
        if (trigger) showRecommendationNotePopover(trigger);
      });

      smartButton.addEventListener("focusout", hideRecommendationNotePopover);

      smartButton.addEventListener("click", function (event) {
        const trigger = event.target.closest("[data-role]");
        if (!trigger) return;
        const role = trigger.getAttribute("data-role");
        if (role === "smart-fill-add-favorite") {
          const favoriteTarget = activeSmartTarget;
          Promise.resolve(onAddCurrentPageToFavorites()).then(function (favorite) {
            if (!favorite || !favorite.id || !smartButton || smartButton.hidden || activeSmartTarget !== favoriteTarget) return;
            refreshRecommendationItems(activeSmartTarget, activeSmartFieldKey);
          });
          return;
        }
        if (role === "smart-fill-recommend-item") {
          fillRecommendedValue(trigger.getAttribute("data-id"));
          return;
        }
        if (role === "smart-fill-trigger") {
          if (!activeSmartFieldKey) return;
          fillCurrentTarget(activeSmartFieldKey);
        }
      });
    }

    return {
      fillTarget,
      handleDocumentPointerDown,
      hide: hideSmartButton,
      isInteractionTarget,
      mount,
      refreshPosition,
      resolveManualOverrideTarget,
      setContextTarget,
      shouldPreserveOnFocusOut() {
        return preserveFocusOut;
      },
      syncTarget
    };
  }

  const api = {
    MAX_RECOMMENDATION_ITEMS,
    buildRecommendationItems,
    createContentScriptSmartFillController
  };

  rootScope.ChromeTestDataContentScriptSmartFill = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
