import { AlertCircleIcon } from "naive-icons/icons/AlertCircleIcon";
import { ClockIcon } from "naive-icons/icons/ClockIcon";
import { CloseIcon } from "naive-icons/icons/CloseIcon";
import { CopyIcon } from "naive-icons/icons/CopyIcon";
import { DownloadIcon } from "naive-icons/icons/DownloadIcon";
import { EllipsisIcon } from "naive-icons/icons/EllipsisIcon";
import { GlobeIcon } from "naive-icons/icons/GlobeIcon";
import { MenuIcon } from "naive-icons/icons/MenuIcon";
import { MonitorIcon } from "naive-icons/icons/MonitorIcon";
import { PencilIcon } from "naive-icons/icons/PencilIcon";
import { PlusIcon } from "naive-icons/icons/PlusIcon";
import { RefreshIcon } from "naive-icons/icons/RefreshIcon";
import { SearchIcon } from "naive-icons/icons/SearchIcon";
import { ShareIcon } from "naive-icons/icons/ShareIcon";
import { SlidersIcon } from "naive-icons/icons/SlidersIcon";
import { StarIcon } from "naive-icons/icons/StarIcon";
import { TrashIcon } from "naive-icons/icons/TrashIcon";
import { UploadIcon } from "naive-icons/icons/UploadIcon";

// 数据管理页使用 animal-island-ui 配套的 naive-icons，按语义名映射到图标组件。
const ICONS = {
  "alert": AlertCircleIcon,
  "clock": ClockIcon,
  "close": CloseIcon,
  "columns": SlidersIcon,
  "copy": CopyIcon,
  "download": DownloadIcon,
  "drag": MenuIcon,
  "edit": PencilIcon,
  "globe": GlobeIcon,
  "more": EllipsisIcon,
  "plus": PlusIcon,
  "random": RefreshIcon,
  "search": SearchIcon,
  "share": ShareIcon,
  "star": StarIcon,
  "system": MonitorIcon,
  "trash": TrashIcon,
  "upload": UploadIcon
};

export type IconName = keyof typeof ICONS;

export function Icon(props: { name: IconName; class?: string; size?: number; fill?: string }) {
  const Component = ICONS[props.name];
  return (
    <span class={"dm-icon" + (props.class ? " " + props.class : "")} data-icon={props.name} aria-hidden="true">
      <Component size={props.size || 18} color="currentColor" fill={props.fill} />
    </span>
  );
}
