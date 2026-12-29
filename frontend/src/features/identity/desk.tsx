"use client";
import Link from "next/link";
import {
  WorkspaceShell,
  type NavigationItem,
} from "@/components/layout/workspace-shell";
import { Live, type Access } from "./live";
import type { Role } from "@/services/api/participant";
import "../notifications/hub.css";
import "../workflows/flow.css";
const navigation: NavigationItem[] = [
  { label: "Workspace", icon: "overview", href: "/workspace" },
  { label: "Marketplace", icon: "work", href: "/marketplace" },
  {
    label: "Notification Centre",
    icon: "queues",
    href: "/workspace/notifications",
  },
  { label: "Account settings", icon: "settings", href: "/workspace/settings" },
];
export function Desk({
  title,
  role,
  children,
}: {
  title: string;
  role?: Role;
  children: (access: Access) => React.ReactNode;
}) {
  return (
    <WorkspaceShell
      account={[]}
      commands={navigation.map((n) => ({
        label: n.label,
        run: () => location.assign(n.href!),
      }))}
      navigation={navigation}
      identity="Account"
      accountMenu={<Link href="/workspace">Account</Link>}
      notifications={
        <Link href="/workspace/notifications">Open notifications</Link>
      }
      trail={["Workspace", title]}
    >
      <div className="mb-hub flow">
        <h1>{title}</h1>
        <Live>
          {(access) =>
            role && access.user.active !== role ? (
              <Link href="/workspace">Select the {role} role to continue</Link>
            ) : (
              children(access)
            )
          }
        </Live>
      </div>
    </WorkspaceShell>
  );
}
