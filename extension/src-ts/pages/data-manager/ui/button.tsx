import { Icon } from "./icon";
import type { ButtonProps } from "./types";

export function Button(props: ButtonProps) {
  const variant = props.variant || "secondary";
  const look = variant === "primary" && props.danger ? "danger" : variant;
  return (
    <button
      type={props.type || "button"}
      form={props.form}
      class={"dm-" + look + "-btn" + (props.small ? " is-small" : "")}
      title={props.title}
      disabled={props.disabled}
      data-autofocus={props.autoFocus ? true : undefined}
      onClick={function () { props.onClick?.(); }}
    >
      {props.icon ? <Icon name={props.icon} /> : null}
      {props.children}
    </button>
  );
}
