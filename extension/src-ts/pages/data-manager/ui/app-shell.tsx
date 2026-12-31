import { Background } from "animal-island-ui";
import type { AppShellProps } from "./types";

export function AppShell(props: AppShellProps) {
  return <Background type="default" className="dm-app">{props.children}</Background>;
}
