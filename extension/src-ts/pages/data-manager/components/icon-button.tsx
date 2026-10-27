import { Button } from "animal-island-ui";
import { Icon, type IconName } from "./icon";

export function IconButton(props: {
  icon: IconName;
  label: string;
  onClick: () => void;
  tone?: "accent" | "danger";
  disabled?: boolean;
}) {
  return (
    <Button
      type="text"
      size="small"
      className={"dm-icon-btn" + (props.tone ? " is-" + props.tone : "")}
      aria-label={props.label}
      title={props.label}
      disabled={props.disabled}
      icon={<Icon name={props.icon} fill={props.tone === "accent" && props.icon === "star" ? "#f5c31c" : undefined} />}
      onClick={function (event) {
        event.stopPropagation();
        props.onClick();
      }}
    />
  );
}
