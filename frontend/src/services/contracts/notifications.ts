import type { Notification } from "../../types/domain";
import type { Role } from "./identity";
export const zones = [
  "UTC",
  "Asia/Kolkata",
  "Europe/London",
  "America/New_York",
  "Asia/Tokyo",
  "Australia/Sydney",
];
export const categories = [
  "Marketplace",
  "Claims",
  "Reviews",
  "Governance",
  "Funding",
  "Learning",
  "Practice",
  "Achievements",
  "Recruitment",
  "Organization",
] as const;
export type Category = (typeof categories)[number];
export const optional: Category[] = [
  "Learning",
  "Practice",
  "Achievements",
  "Organization",
];
export type Notice = Notification & {
  category: Category;
  role: Role;
  title: string;
  archived: boolean;
  target: string | null;
};
export type Preferences = {
  muted: Category[];
  email: boolean;
  push: boolean;
  digest: "Off" | "Daily" | "Weekly";
  quiet: boolean;
  from: string;
  until: string;
  zone: string;
  reduce: boolean;
};
export const defaults = (): Preferences => ({
  muted: [],
  email: false,
  push: false,
  digest: "Off",
  quiet: false,
  from: "22:00",
  until: "07:00",
  zone: "UTC",
  reduce: false,
});
export type Flag = { readAt: Notification["readAt"]; archived: boolean };
export type Snapshot = {
  items: Notice[];
  unread: number;
  preferences: Preferences;
};
export type Action =
  | { kind: "Read" | "Unread" | "Archive" | "Restore"; id: string }
  | { kind: "Read all"; confirmed: true }
  | { kind: "Preferences"; value: Preferences };
export class NotificationError extends Error {
  readonly code = "notification";
}
type Progress = import("./identity").Progress;
export interface SettingsService {
  preview(): Pick<
    Progress,
    "name" | "handle" | "headline" | "bio" | "interests"
  >;
  connect(connected: boolean, confirmed: boolean): void;
  save(profile: Progress, confirmed: boolean): void;
}
export interface NotificationService {
  read(): Snapshot;
  apply(action: Action): Snapshot;
  destination(id: string): string | null;
}
export type SeatSignal = {
  owner: string;
  id: string;
  event: string;
  at: number;
  action: import("./workflows").Action;
};
export function changed() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("mergebase:activity"));
}
