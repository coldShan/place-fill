import { Icon } from "./icon";
import type { IconButtonProps } from "./types";

export function IconButton(props: IconButtonProps) {
  return (
    <button
      type="button"
      class={"dm-icon-btn" + (props.tone ? " is-" + props.tone : "")}
      aria-label={props.label}
      title={props.label}
      disabled={props.disabled}
      onClick={function (event) {
        event.stopPropagation();
        props.onClick();
      }}
    >
      <Icon name={props.icon} />
    </button>
  );
}
