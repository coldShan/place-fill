import { Button } from "animal-island-ui";
import { Icon } from "./icon";
import type { IconButtonProps } from "./types";

const STAR_FILL = "#f5c31c";

export function IconButton(props: IconButtonProps) {
  return (
    <Button
      type="text"
      size="small"
      className={"dm-icon-btn" + (props.tone ? " is-" + props.tone : "")}
      aria-label={props.label}
      title={props.label}
      disabled={props.disabled}
      icon={<Icon name={props.icon} fill={props.tone === "accent" ? STAR_FILL : undefined} />}
      onClick={function (event) {
        event.stopPropagation();
        props.onClick();
      }}
    />
  );
}
