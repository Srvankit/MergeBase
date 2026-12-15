import type { ComponentProps, ReactNode } from "react";
import { LoaderCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
type Children = { children: ReactNode };
export function LoadingIndicator() {
  return (
    <LoaderCircle
      aria-label="Loading"
      role="img"
      className="animate-spin size-5"
    />
  );
}
type Action = ComponentProps<"button"> & {
  variant?:
    "primary" | "secondary" | "outline" | "ghost" | "destructive" | "link";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
};
export function Button({
  variant = "primary",
  size = "md",
  loading,
  disabled,
  children,
  className,
  type = "button",
  ...props
}: Action) {
  return (
    <button
      type={type}
      className={cn("action", className)}
      data-look={variant}
      data-size={size}
      aria-busy={loading}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoadingIndicator />}
      {children}
    </button>
  );
}
export function IconButton({ label, ...props }: Action & { label: string }) {
  return (
    <Button
      variant="ghost"
      className="px-2.5"
      aria-label={label}
      title={label}
      {...props}
    />
  );
}
export function ButtonGroup({ label, children }: Children & { label: string }) {
  return (
    <div className="row gap-1" role="group" aria-label={label}>
      {children}
    </div>
  );
}
export function LinkAction(props: ComponentProps<"a">) {
  return <a className="action" data-look="link" {...props} />;
}
export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("panel", className)} {...props} />;
}
export type Tone =
  "success" | "warning" | "error" | "information" | "primary" | "foreground";
export function Badge({
  children,
  tone = "foreground",
}: Children & { tone?: Tone }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium"
      style={{ color: "var(--" + tone + ")" }}
    >
      {children}
    </span>
  );
}
export function initials(name: string) {
  return name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
export function Avatar({ name }: { name: string }) {
  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      className="inline-grid size-9 shrink-0 place-items-center rounded-full border-2 border-surface bg-elevated text-xs font-semibold text-primary"
    >
      {initials(name)}
    </span>
  );
}
export function AvatarGroup({ names }: { names: string[] }) {
  return (
    <div className="flex -space-x-2">
      {names.map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </div>
  );
}
export function Separator() {
  return <hr />;
}
export function Skeleton() {
  return <div aria-hidden className="h-5 animate-pulse rounded bg-elevated" />;
}
export function Progress({ label, value }: { label: string; value: number }) {
  return (
    <progress
      className="w-full accent-primary"
      aria-label={label}
      max={100}
      value={value}
    />
  );
}
export function Breadcrumb({ items }: { items: string[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="row gap-2">
        {items.map((item, i) => (
          <li
            key={item}
            aria-current={i === items.length - 1 ? "page" : undefined}
          >
            {i > 0 && (
              <span aria-hidden className="secondary mr-2">
                /
              </span>
            )}
            {item}
          </li>
        ))}
      </ol>
    </nav>
  );
}
export function ScrollArea({ children, label }: Children & { label: string }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="max-h-96 overflow-auto"
    >
      {children}
    </div>
  );
}
export function Table({
  caption,
  columns,
  children,
}: Children & { caption: string; columns: string[] }) {
  return (
    <ScrollArea label={caption}>
      <table className="w-full">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </ScrollArea>
  );
}
export function Pagination({
  page,
  total,
  onChange,
}: {
  page: number;
  total: number;
  onChange: (page: number) => void;
}) {
  return (
    <nav className="row" aria-label="Pagination">
      <IconButton
        label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft />
      </IconButton>
      <span aria-live="polite">
        {page} / {total}
      </span>
      <IconButton
        label="Next page"
        disabled={page >= total}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight />
      </IconButton>
    </nav>
  );
}
export function Alert({
  children,
  tone = "information",
}: Children & { tone?: Tone }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className="rounded-lg border p-3"
      style={{ borderLeft: "3px solid var(--" + tone + ")" }}
    >
      {children}
    </div>
  );
}
export function Feedback({
  state,
  children,
  retry,
}: Children & {
  state: "empty" | "error" | "success" | "denied" | "retry";
  retry?: () => void;
}) {
  return (
    <Alert
      tone={
        state === "success"
          ? "success"
          : state === "empty"
            ? "information"
            : state === "denied"
              ? "warning"
              : "error"
      }
    >
      <strong>
        {
          {
            empty: "No results",
            error: "Error",
            success: "Success",
            denied: "Permission denied",
            retry: "Connection lost",
          }[state]
        }
      </strong>
      <div className="secondary">{children}</div>
      {retry && (
        <Button className="mt-2" variant="outline" onClick={retry}>
          Retry
        </Button>
      )}
    </Alert>
  );
}
