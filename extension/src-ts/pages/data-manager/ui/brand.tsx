import { Icon } from "./icon";
import type { BrandProps } from "./types";

function getLogoUrl(): string {
  const iconAssets = window.ChromeTestDataIconAssets;
  return iconAssets?.getIconAssetUrl ? iconAssets.getIconAssetUrl("app-logo") : "";
}

export function Brand(props: BrandProps) {
  return (
    <div class="dm-header-brand">
      <img class="dm-header-logo" src={getLogoUrl()} alt="" />
      <h1 class="dm-header-title">{props.title}</h1>
      {props.site ? (
        <>
          <span class="dm-header-divider" aria-hidden="true" />
          <span class="dm-site-chip" title={"当前站点：" + props.site}>
            <Icon name="globe" />
            <span class="dm-site-chip-text">{props.site}</span>
          </span>
        </>
      ) : null}
    </div>
  );
}
