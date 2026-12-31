import type { BadgeProps, StatusTagProps } from "./types";

export function Badge(props: BadgeProps) {
  return <span class="dm-badge">{props.children}</span>;
}

const STATUS_CLASSES: Record<StatusTagProps["tone"], string> = {
  success: "is-enabled",
  neutral: "is-disabled"
};

export function StatusTag(props: StatusTagProps) {
  return <span class={"dm-status " + STATUS_CLASSES[props.tone]}>{props.children}</span>;
}
