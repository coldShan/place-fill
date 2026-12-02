(function () {
  "use strict";

  const generators = globalThis.ChromeTestDataGenerators;
  const panelStateApi = globalThis.ChromeTestDataPanelState;
  const editableTargetApi = globalThis.ChromeTestDataEditableTarget;
  const elementFormControlApi = globalThis.ChromeTestDataElementFormControl;
  const iconAssetsApi = globalThis.ChromeTestDataIconAssets;
  const fieldMetaApi = globalThis.ChromeTestDataFieldMeta;
  const siteFeatureToggleApi = globalThis.ChromeTestDataSiteFeatureToggle;
  const systemScopeApi = globalThis.ChromeTestDataSystemScope;
  const contentScriptScopeApi = globalThis.ChromeTestDataContentScriptScope;
  const smartFillApi = globalThis.ChromeTestDataSmartFill;
  const aiFormSnapshotApi = globalThis.ChromeTestDataAiFormSnapshot;
  const dataRecordsApi = globalThis.ChromeTestDataDataRecords;
  const panelControllerApi = globalThis.ChromeTestDataContentScriptPanel;
  const smartFillControllerApi = globalThis.ChromeTestDataContentScriptSmartFill;
  const shadowMountApi = globalThis.ChromeTestDataShadowMount;

  if (
    !generators ||
    !panelStateApi ||
    !editableTargetApi ||
    !elementFormControlApi ||
    !iconAssetsApi ||
    !fieldMetaApi ||
    !siteFeatureToggleApi ||
    !systemScopeApi ||
    !contentScriptScopeApi ||
    !smartFillApi ||
    !aiFormSnapshotApi ||
    !panelControllerApi ||
    !smartFillControllerApi ||
    typeof document === "undefined"
  ) {
    return;
  }

  const canRenderPanel = window.top === window;
  const runtimeApi = typeof chrome !== "undefined" ? chrome.runtime : null;
  let smartFillController = null;
  let aiRecognitionPromise = null;
  let lastAiRecognitionSignature = "";
  let localAnnotationPermissionRequired = false;

  // 由 content-script-bootstrap.js 按需加载时复用它已启动的范围解析和消息通道
  const bootstrap = globalThis.ChromeTestDataContentBootstrapContext || null;

  function sendRuntimeMessage(message) {
    if (bootstrap) return bootstrap.sendRuntimeMessage(message);
    return new Promise(function (resolve) {
      if (!runtimeApi || typeof runtimeApi.sendMessage !== "function") {
        resolve({});
        return;
      }
      runtimeApi.sendMessage(message, function (response) {
        void runtimeApi.lastError;
        resolve(response || {});
      });
    });
  }

  // Every scoped read (toggle, favorites, annotations) follows the page's system scope.
  const scopeClient = bootstrap && bootstrap.scopeClient
    ? bootstrap.scopeClient
    : contentScriptScopeApi.createScopeClient({
      document,
      isTopFrame: canRenderPanel,
      sendRuntimeMessage,
      systemScopeApi,
      window
    });
  if (typeof smartFillApi.setScopeResolver === "function") smartFillApi.setScopeResolver(scopeClient.getScope);

  function readSiteFeatureEnabled() {
    return siteFeatureToggleApi.readSiteFeatureEnabled({ scope: scopeClient.getScope() });
  }

  function syncSiteFeatureContextMenu(enabled) {
    if (!runtimeApi || typeof runtimeApi.sendMessage !== "function") return;
    runtimeApi.sendMessage(
      {
        type: "sync-site-feature-context-menu",
        enabled: enabled !== false
      },
      function () {
        void runtimeApi.lastError;
      }
    );
  }

  function syncActiveSmartTarget() {
    if (!smartFillController) return;
    const target = editableTargetApi.findEditableTarget(document.activeElement) || smartFillController.resolveManualOverrideTarget();
    if (target) {
      smartFillController.syncTarget(target);
      return;
    }
    smartFillController.hide();
  }

  function isDocumentShellTarget(target) {
    return !target || target === document || target === document.body || target === document.documentElement;
  }

  let focusSyncPending = false;
  let preserveFocusOut = false;

  function scheduleFocusSync(isFocusOut) {
    preserveFocusOut = isFocusOut;
    if (focusSyncPending) return;
    focusSyncPending = true;
    window.setTimeout(function () {
      focusSyncPending = false;
      const target = document.activeElement;
      if (smartFillController.isInteractionTarget(target)) return;
      if (preserveFocusOut && smartFillController.shouldPreserveOnFocusOut()) return;
      smartFillController.syncTarget(target);
    }, 0);
  }

  function buildAiRecognitionSignature(snapshot) {
    const currentPath = window && window.location
      ? String(window.location.origin || "") + String(window.location.pathname || "")
      : "";
    return JSON.stringify({
      allowedFieldKeys: Array.isArray(snapshot.allowedFieldKeys) ? snapshot.allowedFieldKeys.slice() : [],
      fields: Array.isArray(snapshot.fields)
        ? snapshot.fields.map(function (field) {
          return {
            ariaLabel: field.ariaLabel || "",
            autocomplete: field.autocomplete || "",
            fingerprint: field.fingerprint || "",
            id: field.id || "",
            labels: Array.isArray(field.labels) ? field.labels.slice() : [],
            localFieldKey: field.localFieldKey || "",
            name: field.name || "",
            nearbyText: field.nearbyText || "",
            placeholder: field.placeholder || "",
            tag: field.tag || "",
            type: field.type || ""
          };
        })
        : [],
      path: currentPath
    });
  }

  function refreshAiRecognition() {
    if (!panelController || !panelController.isSiteFeatureEnabled()) return Promise.resolve(false);
    if (aiRecognitionPromise) return aiRecognitionPromise;
    const supportedFieldKeys = smartFillApi.getSupportedFieldKeys();
    const snapshot = aiFormSnapshotApi.buildAiFormSnapshot({
      allowedFieldKeys: supportedFieldKeys,
      document,
      smartFillApi
    });
    if (!snapshot.fields.length) return Promise.resolve(false);
    const snapshotSignature = buildAiRecognitionSignature(snapshot);
    if (snapshotSignature === lastAiRecognitionSignature) return Promise.resolve(false);
    lastAiRecognitionSignature = snapshotSignature;
    aiRecognitionPromise = sendRuntimeMessage({
      type: "classify-form-fields",
      snapshot
    })
      .then(function (response) {
        const fields = response && Array.isArray(response.fields) ? response.fields : [];
        console.info("[place-fill] AI 识别输出", fields);
        if (!fields.length || typeof smartFillApi.applyAiFieldMappings !== "function") return false;
        fields.forEach(function (field) {
          const source = snapshot.fields.find(function (item) {
            return item.fingerprint === field.fingerprint;
          });
          if (source && source.localFieldKey) field.localFieldKey = source.localFieldKey;
        });
        return Promise.resolve(smartFillApi.applyAiFieldMappings(fields)).then(function () {
          syncActiveSmartTarget();
          return true;
        });
      })
      .catch(function () {
        return false;
      })
      .finally(function () {
        aiRecognitionPromise = null;
      });
    return aiRecognitionPromise;
  }

  const panelController = panelControllerApi.createContentScriptPanelController({
    canRenderPanel,
    document,
    editableTargetApi,
    elementFormControlApi,
    fieldMetaApi,
    generators,
    iconAssetsApi,
    onOverridesImported: function () {
      syncActiveSmartTarget();
    },
    onSiteFeatureEnabledChanged: function (enabled) {
      syncSiteFeatureContextMenu(enabled);
      if (!smartFillController) return;
      if (!enabled) {
        smartFillController.hide();
        return;
      }
      refreshAiRecognition();
      syncActiveSmartTarget();
    },
    panelStateApi,
    scopeClient,
    shadowMountApi,
    siteFeatureToggleApi,
    smartFillApi,
    systemScopeApi,
    window
  });

  function dismissBackupReminder() {
    panelController.hideDismissibleDockMessage();
    return sendRuntimeMessage({ type: "dismiss-backup-reminder" });
  }

  function showBackupReminder(message) {
    return readSiteFeatureEnabled().then(function (enabled) {
      if (!canRenderPanel || !siteFeatureToggleApi.isSiteFeatureEnabled(enabled)) {
        panelController.hideDismissibleDockMessage();
        return false;
      }
      panelController.showDockMessage(
        message || "该备份数据啦！",
        true,
        true,
        dismissBackupReminder,
        function () {
          return panelController.exportFullBackup().then(dismissBackupReminder);
        }
      );
      return true;
    });
  }

  function syncBackupReminderState() {
    if (!canRenderPanel) return Promise.resolve();
    return sendRuntimeMessage({ type: "read-backup-reminder-state" }).then(function (response) {
      if (response.pending) showBackupReminder(response.message);
      else panelController.hideDismissibleDockMessage();
    });
  }

  function showLocalAnnotationPermissionReminder() {
    return readSiteFeatureEnabled().then(function (enabled) {
      if (!canRenderPanel || !siteFeatureToggleApi.isSiteFeatureEnabled(enabled)) return false;
      panelController.showDockMessage(
        "本地数据目录需要重新授权",
        true,
        true,
        function () {},
        function () {
          return sendRuntimeMessage({ type: "open-local-annotation-permission" });
        },
        "恢复目录权限"
      );
      return true;
    });
  }

  smartFillController = smartFillControllerApi.createContentScriptSmartFillController({
    document,
    editableTargetApi,
    getFieldValue: panelController.getFieldValue,
    getCurrentScope: scopeClient.getScope,
    iconAssetsApi,
    isEnabled: panelController.isSiteFeatureEnabled,
    listRecommendedProfiles: function (scope) {
      if (!dataRecordsApi || typeof dataRecordsApi.readFavoriteProfiles !== "function") return Promise.resolve([]);
      return dataRecordsApi.readFavoriteProfiles(scope).then(function (entries) {
        return Array.isArray(entries) ? entries : [];
      });
    },
    onAddCurrentPageToFavorites: panelController.addCurrentPageToFavorites,
    onFieldFilled: panelController.consumeFieldValue,
    shadowMountApi,
    smartFillApi,
    refreshAiRecognition,
    window
  });

  function handleScopeChanged() {
    panelController.reloadScope();
    syncActiveSmartTarget();
  }

  function startContentScript() {
    panelController.mount();
    smartFillController.mount();
    scopeClient.onChange(handleScopeChanged);
    syncBackupReminderState().then(function () {
      if (localAnnotationPermissionRequired) showLocalAnnotationPermissionReminder();
    });
    window.setTimeout(refreshAiRecognition, 250);

    document.addEventListener(
      "focusin",
      function (event) {
        if (!isDocumentShellTarget(event.target)) panelController.handleDocumentFocusIn(event.target);
        if (smartFillController && typeof smartFillController.isInteractionTarget === "function" && smartFillController.isInteractionTarget(event.target)) {
          return;
        }
        scheduleFocusSync(false);
      },
      true
    );

    document.addEventListener(
      "focusout",
      function () {
        scheduleFocusSync(true);
      },
      true
    );

    document.addEventListener(
      "contextmenu",
      function (event) {
        syncSiteFeatureContextMenu(panelController.isSiteFeatureEnabled());
        smartFillController.setContextTarget(event.target);
      },
      true
    );

    document.addEventListener(
      "pointerdown",
      function (event) {
        panelController.handleDocumentPointerDown(event.target);
        smartFillController.handleDocumentPointerDown(event.target);
      },
      true
    );

    window.addEventListener("scroll", function () {
      smartFillController.refreshPosition();
    });

    window.addEventListener("resize", function () {
      smartFillController.refreshPosition();
    });

    chrome.runtime.onMessage.addListener(handleRuntimeMessage);
    // 触发按需加载的消息（如点击扩展图标）在加载期间排队，这里补发
    if (bootstrap) bootstrap.attachRuntime(handleRuntimeMessage);
  }

  function handleRuntimeMessage(message) {
    if (!message) return;
    if (message.type === "toggle-test-data-panel") {
      panelController.toggleVisible();
      return;
    }
    if (message.type === "show-backup-reminder") {
      showBackupReminder(message.message);
      return;
    }
    if (message.type === "hide-backup-reminder") {
      panelController.hideDismissibleDockMessage();
      return;
    }
    if (message.type === "add-current-page-to-favorites") {
      panelController.addCurrentPageToFavorites();
      return;
    }
    if (message.type === "apply-smart-fill-override") {
      const target = smartFillController.resolveManualOverrideTarget();
      if (!target) return;
      Promise.resolve(smartFillApi.setManualFieldOverride(target, message.fieldKey)).then(function (ok) {
        if (ok === false) return;
        smartFillController.fillTarget(target, message.fieldKey);
      });
      return;
    }
    if (message.type === "suppress-smart-fill-recognition") {
      const target = smartFillController.resolveManualOverrideTarget();
      if (!target) return;
      Promise.resolve(smartFillApi.setManualFieldOverride(target, smartFillApi.MANUAL_FIELD_OVERRIDE_NONE)).then(function (ok) {
        if (ok !== false) smartFillController.syncTarget(target);
      });
      return;
    }
    if (message.type === "clear-smart-fill-override") {
      const target = smartFillController.resolveManualOverrideTarget();
      if (!target) return;
      Promise.resolve(smartFillApi.clearManualFieldOverride(target)).then(function () {
        smartFillController.syncTarget(target);
      });
    }
  }

  function loadAnnotationsAndStart() {
    if (typeof smartFillApi.loadManualFieldOverrides !== "function") {
      startContentScript();
      return;
    }
    sendRuntimeMessage({ type: "prepare-local-annotation-file" }).then(function (response) {
      localAnnotationPermissionRequired = !!(response && response.permissionRequired);
      return Promise.all([
        Promise.resolve(smartFillApi.loadManualFieldOverrides()),
        typeof smartFillApi.loadAiFieldMappings === "function" ? Promise.resolve(smartFillApi.loadAiFieldMappings()) : Promise.resolve()
      ]);
    }).then(startContentScript, startContentScript);
  }

  // The scope is resolved first so annotations, the toggle and favorites load under it.
  scopeClient.start().then(loadAnnotationsAndStart, loadAnnotationsAndStart);
})();
