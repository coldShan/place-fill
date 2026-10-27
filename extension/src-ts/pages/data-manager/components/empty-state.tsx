import type { ComponentChildren } from "preact";
import { Card } from "animal-island-ui";
import { Icon, type IconName } from "./icon";

export function EmptyState(props: { icon: IconName; title: string; description: string; children?: ComponentChildren }) {
  return (
    <Card type="dashed" className="dm-empty-state">
      <span class="dm-empty-icon">
        <Icon name={props.icon} size={32} />
      </span>
      <h2>{props.title}</h2>
      <p>{props.description}</p>
      {props.children}
    </Card>
  );
}
