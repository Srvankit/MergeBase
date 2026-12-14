"use client";
import {
  Dialog as D,
  AlertDialog as A,
  DropdownMenu as M,
  Popover as P,
  Tooltip as T,
  Tabs as B,
  Toast as N,
} from "radix-ui";
import { useState, type ReactElement, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button, IconButton } from "./core";
import { SearchInput } from "./forms";
type Overlay = { trigger: ReactElement; title: string; children: ReactNode };
const shade = "fixed inset-0 z-(--modal) bg-(--overlay)";
export function Dialog({
  trigger,
  title,
  children,
  sheet = false,
  onOpenChange,
}: Overlay & { sheet?: boolean; onOpenChange?: (open: boolean) => void }) {
  return (
    <D.Root onOpenChange={onOpenChange}>
      <D.Trigger asChild>{trigger}</D.Trigger>
      <D.Portal>
        <D.Overlay className={shade} />
        <D.Content
          aria-describedby={undefined}
          className={"dialog stack " + (sheet ? "sheet" : "")}
        >
          <div className="row justify-between">
            <D.Title className="card-title">{title}</D.Title>
            <D.Close asChild>
              <IconButton label="Close">
                <X />
              </IconButton>
            </D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
export const DialogClose = D.Close;
export function AlertDialog({
  trigger,
  title,
  children,
  onConfirm,
}: Overlay & { onConfirm: () => void }) {
  return (
    <A.Root>
      <A.Trigger asChild>{trigger}</A.Trigger>
      <A.Portal>
        <A.Overlay className={shade} />
        <A.Content className="dialog stack">
          <A.Title className="card-title">{title}</A.Title>
          <A.Description>{children}</A.Description>
          <div className="row">
            <A.Cancel asChild>
              <Button variant="secondary">Cancel</Button>
            </A.Cancel>
            <A.Action asChild>
              <Button variant="destructive" onClick={onConfirm}>
                Confirm
              </Button>
            </A.Action>
          </div>
        </A.Content>
      </A.Portal>
    </A.Root>
  );
}
export function Popover({ trigger, title, children }: Overlay) {
  return (
    <P.Root>
      <P.Trigger asChild>{trigger}</P.Trigger>
      <P.Portal>
        <P.Content
          aria-label={title}
          sideOffset={8}
          collisionPadding={12}
          className="float p-4"
        >
          <strong>{title}</strong>
          <div>{children}</div>
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}
export function Tooltip({ trigger, title }: Omit<Overlay, "children">) {
  return (
    <T.Provider delayDuration={250}>
      <T.Root>
        <T.Trigger asChild>{trigger}</T.Trigger>
        <T.Portal>
          <T.Content sideOffset={6} className="float text-sm">
            {title}
          </T.Content>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}
export type Command = { label: string; run: () => void };
export function Dropdown({
  trigger,
  items,
}: {
  trigger: ReactElement;
  items: Command[];
}) {
  return (
    <M.Root>
      <M.Trigger asChild>{trigger}</M.Trigger>
      <M.Portal>
        <M.Content sideOffset={6} collisionPadding={12} className="float grid">
          {items.map((i) => (
            <M.Item
              className="item cursor-pointer"
              key={i.label}
              onSelect={i.run}
            >
              {i.label}
            </M.Item>
          ))}
        </M.Content>
      </M.Portal>
    </M.Root>
  );
}
export function CommandPalette({
  trigger,
  items,
}: {
  trigger: ReactElement;
  items: Command[];
}) {
  const [q, set] = useState("");
  const matches = items.filter((i) =>
    i.label.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <Dialog trigger={trigger} title="Commands">
      <SearchInput
        aria-label="Find command"
        placeholder="Find a command"
        ref={(el) => {
          el?.focus();
        }}
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      <div className="grid">
        {matches.map((i) => (
          <D.Close key={i.label} className="item" onClick={i.run}>
            {i.label}
          </D.Close>
        ))}
        {!matches.length && <p role="status">No matching commands</p>}
      </div>
    </Dialog>
  );
}
export function Tabs({
  items,
  label,
}: {
  items: Record<string, ReactNode>;
  label: string;
}) {
  return (
    <B.Root defaultValue={Object.keys(items)[0]}>
      <B.List aria-label={label} className="row gap-1">
        {Object.keys(items).map((i) => (
          <B.Trigger className="item" value={i} key={i}>
            {i}
          </B.Trigger>
        ))}
      </B.List>
      {Object.entries(items).map(([i, x]) => (
        <B.Content className="py-4" value={i} key={i}>
          {x}
        </B.Content>
      ))}
    </B.Root>
  );
}
export function Accordion({
  title,
  children,
}: Pick<Overlay, "title" | "children">) {
  return (
    <details className="border-t py-3">
      <summary className="label py-2">{title}</summary>
      {children}
    </details>
  );
}
export function Toast({
  message,
  open,
  onChange,
}: {
  message: string;
  open: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <N.Provider>
      <N.Root className="float row" open={open} onOpenChange={onChange}>
        <N.Title className="pl-2">{message}</N.Title>
        <N.Close asChild>
          <IconButton label="Dismiss notification">
            <X />
          </IconButton>
        </N.Close>
      </N.Root>
      <N.Viewport className="fixed right-3 bottom-3 z-(--floating)" />
    </N.Provider>
  );
}
