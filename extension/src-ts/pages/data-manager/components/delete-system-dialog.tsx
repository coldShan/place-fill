import { useState } from "preact/hooks";
import { Button, Radio } from "animal-island-ui";
import type { SystemProfile } from "../../../shared/system-scope";
import { getDeleteTargets } from "../lib/systems";
import { Dialog } from "./dialog";

export function DeleteSystemDialog(props: {
  system: SystemProfile;
  onClose: () => void;
  onConfirm: (targetScope: string) => Promise<void>;
}) {
  const targets = getDeleteTargets(props.system);
  const [selected, setSelected] = useState(targets[0]?.scope || "");
  const [submitting, setSubmitting] = useState(false);

  async function submit(): Promise<void> {
    if (!selected || submitting) return;
    setSubmitting(true);
    try {
      await props.onConfirm(selected);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      title={"删除系统「" + (props.system.name || "未命名系统") + "」"}
      description="系统记录将被删除，它的常用数据、生成记录、字段标注和开关会退回到下面选中的站点，之后可继续使用或手动清理。"
      onClose={props.onClose}
      footer={
        <>
          <Button onClick={props.onClose}>取消</Button>
          <Button type="primary" danger disabled={!selected || submitting} onClick={function () { void submit(); }}>
            删除系统
          </Button>
        </>
      }
    >
      <div class="dm-radio-list">
        <Radio
          direction="vertical"
          value={selected}
          options={targets.map(function (target) {
            return {
              value: target.scope,
              label: (
                <span class="dm-site-option" title={target.scope}>
                  <span class="dm-site-option-name">{target.label}</span>
                  <span class="dm-site-option-meta">退回此站点</span>
                </span>
              )
            };
          })}
          onChange={function (value) { setSelected(String(value)); }}
        />
      </div>
    </Dialog>
  );
}
