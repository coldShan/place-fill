import { Button as IslandButton } from "animal-island-ui";
import { Icon } from "./icon";
import type { ButtonProps } from "./types";

function getIslandType(props: ButtonProps): "primary" | "default" | "text" | "dashed" | "link" {
  if (props.variant === "primary" || props.variant === "link") return props.variant;
  // 弱化操作：页头用文字按钮，表单里的小号「添加」类操作用虚线按钮
  if (props.variant === "ghost") return props.small ? "dashed" : "text";
  return "default";
}

export function Button(props: ButtonProps) {
  return (
    <IslandButton
      type={getIslandType(props)}
      htmlType={props.type || "button"}
      size={props.small || props.variant === "link" ? "small" : "middle"}
      danger={props.danger}
      form={props.form}
      title={props.title}
      disabled={props.disabled}
      data-autofocus={props.autoFocus ? true : undefined}
      icon={props.icon ? <Icon name={props.icon} /> : undefined}
      onClick={function () { props.onClick?.(); }}
    >
      {props.children}
    </IslandButton>
  );
}
