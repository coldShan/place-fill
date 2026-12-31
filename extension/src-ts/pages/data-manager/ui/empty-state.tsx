import { Card } from "animal-island-ui";
import { Icon } from "./icon";
import type { EmptyStateProps } from "./types";

export function EmptyState(props: EmptyStateProps) {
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
