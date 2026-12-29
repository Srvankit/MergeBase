"use client";
import { Boundary, NotificationBell } from "@/features/notifications/shared";
import { WorkspaceShell, type ShellProps } from "./workspace-shell";
export type { NavigationByRole, NavigationItem } from "./workspace-shell";
export function Application(props: Omit<ShellProps, "bell">) {
  return (
    <Boundary enabled={!!props.accountMenu}>
      <WorkspaceShell
        {...props}
        bell={props.accountMenu ? <NotificationBell /> : undefined}
      />
    </Boundary>
  );
}
