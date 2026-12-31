import type { IconName, IconProps } from "./types";

type IconAssetsApi = {
  getIconAssetUrl?: (name: string) => string;
};

declare global {
  interface Window {
    ChromeTestDataIconAssets?: IconAssetsApi;
  }
}

// 语义名 → 本地 Lucide 图标（见 extension/src/icon-assets.js）
const LUCIDE_ICONS: Record<IconName, string> = {
  alert: "circle-alert",
  close: "x",
  columns: "columns-3",
  copy: "copy",
  download: "download",
  drag: "grip-vertical",
  edit: "pencil",
  globe: "globe",
  history: "refresh-cw",
  more: "ellipsis",
  plus: "plus",
  random: "dices",
  search: "search",
  share: "copy-plus",
  star: "star",
  system: "building-2",
  trash: "trash-2",
  upload: "upload"
};

export function Icon(props: IconProps) {
  const assetName = LUCIDE_ICONS[props.name];
  const iconAssets = typeof window !== "undefined" ? window.ChromeTestDataIconAssets : undefined;
  const url = iconAssets?.getIconAssetUrl ? iconAssets.getIconAssetUrl(assetName) : "";
  return (
    <span
      class={"dm-icon" + (props.class ? " " + props.class : "")}
      data-icon={assetName}
      aria-hidden="true"
      style={{ "--ctdp-icon-url": 'url("' + url + '")' }}
    />
  );
}
