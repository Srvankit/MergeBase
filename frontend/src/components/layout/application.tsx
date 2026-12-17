"use client";
import { Boundary, NotificationBell } from "@/features/notifications/shared";
import { useState, type ReactNode } from "react";
import {
  Users,
  Undo2,
  ShieldCheck,
  CircleOff,
  Flag,
  ChartNoAxesCombined,
  FileText,
  Bookmark,
  Wallet,
  History,
  Layers,
  ListOrdered,
  Send,
  Receipt,
  Award,
  Bell,
  Menu,
  PanelLeft,
  Search,
  Square,
  UserRound,
  LayoutGrid,
  Compass,
  GitPullRequest,
  Settings,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ThemePicker } from "./theme";
import {
  Dialog,
  DialogClose,
  Popover,
  Dropdown,
  CommandPalette,
  type Command,
} from "@/components/ui/interactive";
import { Breadcrumb, IconButton } from "@/components/ui/core";
const icons = {
  team: Users,
  refund: Undo2,
  consent: ShieldCheck,
  cancel: CircleOff,
  dispute: Flag,
  chart: ChartNoAxesCombined,
  reports: FileText,
  saved: Bookmark,
  earnings: Wallet,
  history: History,
  claims: Layers,
  queues: ListOrdered,
  submissions: Send,
  settlements: Receipt,
  reputation: Award,
  overview: LayoutGrid,
  discover: Compass,
  work: GitPullRequest,
  settings: Settings,
  other: Square,
};
export type NavigationItem = {
  label: string;
  icon: keyof typeof icons;
  href?: string;
  group?: string;
  active?: boolean;
};
export type NavigationByRole = Partial<
  Record<
    "hunter" | "funder" | "maintainer" | "company" | "administration",
    NavigationItem[]
  >
>;
type Props = {
  children: ReactNode;
  navigation: NavigationItem[];
  trail: string[];
  commands: Command[];
  account: Command[];
  accountMenu?: ReactNode;
  identity: string;
  notifications: ReactNode;
};
export function Application({
  navigation,
  children,
  commands,
  account,
  accountMenu,
  identity,
  trail,
  notifications,
}: Props) {
  const [mini, set] = useState(false);
  function links(collapsed = false, mobile = false) {
    return (
      <nav aria-label="Workspace" className="grid gap-2">
        {navigation.map(({ label, href, icon, group, active }) => {
          const Icon = icons[icon];
          const content = (
            <>
              <Icon aria-hidden />
              {!collapsed && label}
            </>
          );
          const anchor = (
            <a
              key={label}
              href={href}
              aria-current={active ? "page" : undefined}
              aria-label={label}
              title={label}
              className="item"
            >
              {content}
            </a>
          );
          const item = href ? (
            mobile ? (
              <DialogClose key={label} asChild>
                {anchor}
              </DialogClose>
            ) : (
              anchor
            )
          ) : (
            <span
              aria-disabled
              key={label}
              title={label + " unavailable"}
              aria-label={collapsed ? label + " unavailable" : undefined}
              role="link"
              className="item text-muted-text"
            >
              {content}
              {!collapsed && <span className="ml-auto text-xs">Soon</span>}
            </span>
          );
          return group && !collapsed ? (
            <div className="nav-section" key={label}>
              <small>{group}</small>
              {item}
            </div>
          ) : (
            item
          );
        })}
      </nav>
    );
  }
  return (
    <Boundary enabled={!!accountMenu}>
      <div className="flex min-h-svh">
        <aside
          style={{ width: mini ? "var(--mini)" : "var(--rail)" }}
          className="sticky top-0 hidden h-svh shrink-0 overflow-y-auto border-r bg-surface px-3 transition-[width] duration-(--slow) md:block"
        >
          <div className="flex h-(--header) items-center justify-center">
            <Logo icon={mini} compact />
          </div>
          {links(mini)}
        </aside>
        <div className="min-w-0 flex-1">
          <header className="row min-h-(--header) justify-between gap-1 border-b px-3 py-2">
            <div className="row gap-1">
              <div className="md:hidden">
                <Dialog
                  sheet
                  title="Workspace"
                  trigger={
                    <IconButton label="Open navigation">
                      <Menu />
                    </IconButton>
                  }
                >
                  {links(false, true)}
                </Dialog>
              </div>
              <IconButton
                label="Toggle sidebar"
                aria-expanded={!mini}
                className="hidden px-2 md:flex"
                onClick={() => set(!mini)}
              >
                <PanelLeft />
              </IconButton>
              <div className="hidden lg:block">
                <Breadcrumb items={trail} />
              </div>
            </div>
            <div className="row gap-0">
              <CommandPalette
                items={commands}
                trigger={
                  <IconButton label="Commands">
                    <Search />
                  </IconButton>
                }
              />
              {accountMenu ? (
                <NotificationBell />
              ) : (
                <Popover
                  title="Notifications"
                  trigger={
                    <IconButton label="Notifications">
                      <Bell />
                    </IconButton>
                  }
                >
                  {notifications}
                </Popover>
              )}
              <ThemePicker />
              {accountMenu ?? (
                <Dropdown
                  trigger={
                    <IconButton label={identity}>
                      <UserRound />
                    </IconButton>
                  }
                  items={account}
                />
              )}
            </div>
          </header>
          <main className="wrap py-8">{children}</main>
        </div>
      </div>
    </Boundary>
  );
}
