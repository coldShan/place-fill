import { Tag, Title } from "animal-island-ui";
import { Icon } from "./icon";
import type { BrandProps } from "./types";

declare global {
  interface Window {
    ChromeTestDataIconAssets?: { getIconAssetUrl?: (name: string) => string };
  }
}

function getLogoUrl(): string {
  const iconAssets = window.ChromeTestDataIconAssets;
  return iconAssets?.getIconAssetUrl ? iconAssets.getIconAssetUrl("app-logo") : "";
}

export function Brand(props: BrandProps) {
  return (
    <div class="dm-header-brand">
      <img class="dm-header-logo" src={getLogoUrl()} alt="" />
      <h1 class="dm-header-title">
        <Title size="middle" color="app-green">{props.title}</Title>
      </h1>
      {props.site ? (
        <span class="dm-site-chip" title={"当前站点：" + props.site}>
          <Tag color="app-teal" variant="soft">
            <Icon name="globe" size={16} />
            <span class="dm-site-chip-text">{props.site}</span>
          </Tag>
        </span>
      ) : null}
    </div>
  );
}
