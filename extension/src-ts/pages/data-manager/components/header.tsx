import type { ComponentChildren } from "preact";
import type { SystemProfile } from "../../../shared/system-scope";
import { formatScopeLabel } from "../lib/scope-label";
import { Brand } from "../ui";

export function Header(props: { scope: string; systems: SystemProfile[]; children?: ComponentChildren }) {
  return (
    <header class="dm-header">
      <Brand title="数据管理" site={props.scope ? formatScopeLabel(props.scope, props.systems) : undefined} />
      <div class="dm-header-actions">{props.children}</div>
    </header>
  );
}
