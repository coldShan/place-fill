import { Tag, type TagColor } from "animal-island-ui";
import type { BadgeProps, StatusTagProps } from "./types";

export function Badge(props: BadgeProps) {
  return <Tag size="small" color="app-yellow" className="dm-badge">{props.children}</Tag>;
}

const STATUS_COLORS: Record<StatusTagProps["tone"], TagColor> = {
  success: "app-green",
  neutral: "default"
};

export function StatusTag(props: StatusTagProps) {
  return <Tag size="small" variant="soft" color={STATUS_COLORS[props.tone]} className="dm-status">{props.children}</Tag>;
}
