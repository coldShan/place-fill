import type { ComponentChildren } from "preact";
import { Tag, Title } from "animal-island-ui";
import type { SystemProfile } from "../../../shared/system-scope";
import { formatScopeLabel } from "../lib/scope-label";
import { Icon } from "./icon";

const APP_LOGO_PATH = "assets/app-icons/icon-128.png";

function getLogoUrl(): string {
  return typeof chrome !== "undefined" && chrome.runtime?.getURL ? chrome.runtime.getURL(APP_LOGO_PATH) : "";
}

export function Header(props: { scope: string; systems: SystemProfile[]; children?: ComponentChildren }) {
  const scopeLabel = props.scope ? formatScopeLabel(props.scope, props.systems) : "";
  return (
    <header class="dm-header">
      <div class="dm-header-brand">
        <img class="dm-header-logo" src={getLogoUrl()} alt="" />
        <h1 class="dm-header-title">
          <Title size="middle" color="app-green">数据管理</Title>
        </h1>
        {props.scope ? (
          <span class="dm-site-chip" title={"当前站点：" + scopeLabel}>
            <Tag color="app-teal" variant="soft">
              <Icon name="globe" size={16} />
              <span class="dm-site-chip-text">{scopeLabel}</span>
            </Tag>
          </span>
        ) : null}
      </div>
      <div class="dm-header-actions">{props.children}</div>
    </header>
  );
}
