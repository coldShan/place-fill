import type { AppShellProps } from "./types";

export function AppShell(props: AppShellProps) {
  return <div class="dm-app">{props.children}</div>;
}
