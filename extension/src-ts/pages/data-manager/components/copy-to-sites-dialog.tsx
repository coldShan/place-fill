import { useEffect, useState } from "preact/hooks";
import { Button, Checkbox, Input } from "animal-island-ui";
import { listScopeSummaries, type ScopeSummary } from "../page-model";
import type { SystemProfile } from "../../../shared/system-scope";
import { buildCopyTargets, parseScopeInput } from "../lib/scope-input";
import { formatScopeLabel } from "../lib/scope-label";
import { Dialog } from "./dialog";
import { Icon } from "./icon";

export function CopyToSitesDialog(props: {
  scope: string;
  systems: SystemProfile[];
  title: string;
  onClose: () => void;
  onConfirm: (targetScopes: string[]) => Promise<void>;
}) {
  const [sites, setSites] = useState<ScopeSummary[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [manualInput, setManualInput] = useState("");
  const [manualError, setManualError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(function () {
    void listScopeSummaries().then(function (summaries) {
      setSites(buildCopyTargets(summaries, props.systems, props.scope));
    }, function () {
      setSites(buildCopyTargets([], props.systems, props.scope));
    });
  }, [props.scope]);

  const keyword = filter.trim().toLowerCase();
  const visibleSites = (sites || []).filter(function (site) {
    return !keyword
      || site.scope.includes(keyword)
      || formatScopeLabel(site.scope, props.systems).toLowerCase().includes(keyword);
  });

  function addManualSite(): void {
    const parsed = parseScopeInput(manualInput, props.scope, props.systems);
    if (parsed.error) {
      setManualError(parsed.error);
      return;
    }
    setSites(function (current) {
      const list = current || [];
      return list.some(function (site) { return site.scope === parsed.scope; })
        ? list
        : list.concat({ favorites: 0, history: 0, scope: parsed.scope });
    });
    setSelected(function (current) {
      return current.includes(parsed.scope) ? current : current.concat(parsed.scope);
    });
    setFilter("");
    setManualInput("");
    setManualError("");
  }

  async function submit(): Promise<void> {
    if (!selected.length || submitting) return;
    setSubmitting(true);
    try {
      await props.onConfirm(selected);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      title={"复制「" + props.title + "」到其他站点"}
      description="将写入目标站点的常用数据；目标站点已有相同数据时会跳过。"
      onClose={props.onClose}
      footer={
        <>
          <Button onClick={props.onClose}>取消</Button>
          <Button type="primary" disabled={!selected.length || submitting} onClick={function () { void submit(); }}>
            {selected.length ? "复制到 " + selected.length + " 个站点" : "选择目标站点"}
          </Button>
        </>
      }
    >
      <div class="dm-site-picker">
        <Input
          type="search"
          size="small"
          className="dm-search"
          shadow
          value={filter}
          placeholder="筛选站点"
          aria-label="筛选站点"
          prefix={<Icon name="search" class="dm-search-icon" />}
          allowClear
          clearAriaLabel="清空筛选"
          onClear={function () { setFilter(""); }}
          onChange={function (event) { setFilter(event.currentTarget.value); }}
        />
        <div class="dm-site-list" role="group" aria-label="目标站点">
          {sites === null ? <p class="dm-site-empty">正在读取站点…</p> : null}
          {sites !== null && !visibleSites.length ? (
            <p class="dm-site-empty">{sites.length ? "没有匹配的站点" : "还没有其他站点的数据，可在下方手动添加。"}</p>
          ) : null}
          {visibleSites.length ? (
            <Checkbox
              className="dm-check-list"
              direction="vertical"
              value={selected}
              options={visibleSites.map(function (site) {
                return {
                  value: site.scope,
                  label: (
                    <span class="dm-site-option" title={site.scope}>
                      <span class="dm-site-option-name">{formatScopeLabel(site.scope, props.systems)}</span>
                      <span class="dm-site-option-meta">常用 {site.favorites} · 记录 {site.history}</span>
                    </span>
                  )
                };
              })}
              onChange={function (values) { setSelected(values.map(String)); }}
            />
          ) : null}
        </div>
        <div class="dm-form-field">
          <span class="dm-form-label">其他站点</span>
          <div class="dm-inline-form">
            <Input
              className="dm-field-input"
              shadow
              size="small"
              status={manualError ? "warning" : undefined}
              value={manualInput}
              placeholder="输入域名或粘贴网址"
              aria-label="输入其他站点"
              aria-describedby={manualError ? "dm-manual-site-error" : undefined}
              onChange={function (event) {
                setManualInput(event.currentTarget.value);
                setManualError("");
              }}
              onKeyDown={function (event) {
                if (event.key !== "Enter") return;
                event.preventDefault();
                addManualSite();
              }}
            />
            <Button size="small" icon={<Icon name="plus" />} onClick={addManualSite}>
              添加
            </Button>
          </div>
          {manualError ? (
            <span id="dm-manual-site-error" class="dm-field-warning">
              <Icon name="alert" />
              {manualError}
            </span>
          ) : null}
        </div>
      </div>
    </Dialog>
  );
}
