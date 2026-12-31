import { useEffect, useState } from "preact/hooks";
import { listScopeSummaries, type ScopeSummary } from "../page-model";
import type { SystemProfile } from "../../../shared/system-scope";
import { buildCopyTargets, parseScopeInput } from "../lib/scope-input";
import { formatScopeLabel } from "../lib/scope-label";
import { Button, CheckboxList, Dialog, Icon, SearchInput, TextInput } from "../ui";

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

  function toggle(scope: string): void {
    setSelected(function (current) {
      return current.includes(scope)
        ? current.filter(function (item) { return item !== scope; })
        : current.concat(scope);
    });
  }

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
          <Button variant="primary" disabled={!selected.length || submitting} onClick={function () { void submit(); }}>
            {selected.length ? "复制到 " + selected.length + " 个站点" : "选择目标站点"}
          </Button>
        </>
      }
    >
      <div class="dm-site-picker">
        <SearchInput block value={filter} placeholder="筛选站点" label="筛选站点" onChange={setFilter} />
        <div class="dm-site-list" role="group" aria-label="目标站点">
          {sites === null ? <p class="dm-site-empty">正在读取站点…</p> : null}
          {sites !== null && !visibleSites.length ? (
            <p class="dm-site-empty">{sites.length ? "没有匹配的站点" : "还没有其他站点的数据，可在下方手动添加。"}</p>
          ) : null}
          {visibleSites.length ? (
            <CheckboxList
              options={visibleSites.map(function (site) {
                return {
                  value: site.scope,
                  label: formatScopeLabel(site.scope, props.systems),
                  title: site.scope,
                  meta: "常用 " + site.favorites + " · 记录 " + site.history
                };
              })}
              selected={selected}
              onToggle={toggle}
            />
          ) : null}
        </div>
        <div class="dm-form-field">
          <span class="dm-form-label">其他站点</span>
          <div class="dm-inline-form">
            <TextInput
              value={manualInput}
              placeholder="输入域名或粘贴网址"
              label="输入其他站点"
              warning={!!manualError}
              describedBy={manualError ? "dm-manual-site-error" : undefined}
              onChange={function (value) {
                setManualInput(value);
                setManualError("");
              }}
              onEnter={addManualSite}
            />
            <Button icon="plus" onClick={addManualSite}>添加</Button>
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
