import { Icon } from "./icon";
import type { EmptyStateProps } from "./types";

export function EmptyState(props: EmptyStateProps) {
  return (
    <section class="dm-empty-state">
      <span class="dm-empty-icon">
        <Icon name={props.icon} />
      </span>
      <h2>{props.title}</h2>
      <p>{props.description}</p>
      {props.children}
    </section>
  );
}
