"use client";
import { useState } from "react";
import { Plus, SlidersHorizontal, Info } from "lucide-react";
import {
  Button,
  ButtonGroup,
  IconButton,
  Card,
  Feedback,
  Pagination,
  LinkAction,
  Skeleton,
  Progress,
  Separator,
  Alert,
} from "@/components/ui/core";
import {
  Field,
  Input,
  Select,
  PasswordInput,
  Textarea,
  Switch,
  RadioGroup,
  Label,
  Checkbox,
} from "@/components/ui/forms";
import {
  AlertDialog,
  Dialog,
  Dropdown,
  Popover,
  Tabs,
  Tooltip,
  Toast,
  CommandPalette,
  Accordion,
} from "@/components/ui/interactive";
import { SearchFilters, DataTable } from "@/components/shared/dashboard";
import { TransactionStatus, Currency } from "@/components/shared/domain";
import type { Sample } from "./samples";
export function Actions() {
  const [message, set] = useState("");
  const notify = (s: string) => () => set(s + " · Sample");
  const items = ["Copy reference", "Save view"].map((label) => ({
    label: "Preview: " + label,
    run: notify(label),
  }));
  return (
    <div className="stack">
      <Card className="stack">
        <h3 className="card-title">Buttons</h3>
        <ButtonGroup label="Button variants">
          {(
            [
              "primary",
              "secondary",
              "outline",
              "ghost",
              "destructive",
              "link",
            ] as const
          ).map((variant) => (
            <Button
              key={variant}
              variant={variant}
              onClick={notify(variant)}
              className="capitalize"
            >
              {variant}
            </Button>
          ))}
        </ButtonGroup>
        <div className="row">
          <Button size="lg" onClick={notify("Add")}>
            <Plus />
            Large
          </Button>
          <Button size="sm" onClick={notify("Small")}>
            Small
          </Button>
          <Button disabled>Disabled</Button>
          <Button loading>Saving</Button>
          <Tooltip
            title="Keyboard focus or hover"
            trigger={
              <IconButton label="Show tip" onClick={notify("Tip")}>
                <Info />
              </IconButton>
            }
          />
          <LinkAction href="#forms">Go to forms</LinkAction>
        </div>
        <p className="caption">
          Hover a button or press Tab to inspect its focus ring.
        </p>
      </Card>
      <Card className="stack">
        <h3 className="card-title">Overlays & notifications</h3>
        <div className="row">
          <Dialog
            title="Preview details"
            trigger={<Button>Open dialog</Button>}
          >
            <p>Tab through these controls or press Escape to return.</p>
            <Label>
              <Checkbox />
              Sample preference
            </Label>
          </Dialog>
          <AlertDialog
            title="Clear sample?"
            trigger={<Button variant="outline">Alert dialog</Button>}
            onConfirm={notify("Confirmed")}
          >
            This is an interaction preview. No data will change.
          </AlertDialog>
          <Dialog
            sheet
            title="Filters"
            trigger={<Button variant="secondary">Sheet</Button>}
          >
            <Label>
              <Switch />
              Show samples
            </Label>
          </Dialog>
          <Dropdown
            items={items}
            trigger={<Button variant="secondary">Dropdown</Button>}
          />
          <Popover
            title="Sample data"
            trigger={<Button variant="secondary">Popover</Button>}
          >
            This preview is local.
          </Popover>
          <CommandPalette
            items={items}
            trigger={<Button variant="secondary">Commands</Button>}
          />
          <Button variant="outline" onClick={notify("Notification")}>
            Show toast
          </Button>
        </div>
      </Card>
      <Toast
        message={message}
        open={!!message}
        onChange={(open) => {
          if (!open) set("");
        }}
      />
    </div>
  );
}
export function Forms() {
  const [email, set] = useState("developer");
  return (
    <Card className="stack">
      <div className="tiles">
        <Field label="Display name" hint="Use a sample name.">
          {(p) => <Input {...p} placeholder="Name" />}
        </Field>
        <Field
          label="Contact email"
          error={
            !/^[^@ ]+@[^@ ]+\.[^@ ]+$/.test(email)
              ? "Enter a complete email address."
              : undefined
          }
        >
          {(p) => (
            <Input
              {...p}
              value={email}
              type="email"
              onChange={(e) => set(e.target.value)}
            />
          )}
        </Field>
        <Field label="Sample password" hint="Do not use real credentials.">
          {(p) => <PasswordInput {...p} autoComplete="new-password" />}
        </Field>
        <Field label="Density">
          {(p) => (
            <Select {...p}>
              <option>Comfortable</option>
              <option>Compact</option>
            </Select>
          )}
        </Field>
      </div>
      <Field label="Notes">{(p) => <Textarea {...p} />}</Field>
      <div className="row justify-between">
        <Label>
          <Checkbox />
          Include drafts
        </Label>
        <Label>
          <Switch />
          Show details
        </Label>
        <RadioGroup label="View" options={["List", "Grid"]} />
      </div>
    </Card>
  );
}
export function States() {
  const [done, set] = useState(false);
  return (
    <Card>
      <Tabs
        label="Feedback variants"
        items={{
          States: (
            <div className="tiles">
              <Feedback state="empty">Try another search.</Feedback>
              <Feedback state="error">Sample failed to load.</Feedback>
              <Feedback state="success">Preview loaded.</Feedback>
              <Feedback state="denied">Requires maintainer access.</Feedback>
              {done ? (
                <Alert tone="success">Sample restored</Alert>
              ) : (
                <Feedback state="retry" retry={() => set(true)}>
                  Simulate recovery.
                </Feedback>
              )}
            </div>
          ),
          Loading: (
            <div className="stack">
              <Skeleton />
              <Progress value={60} label="Sample progress" />
            </div>
          ),
        }}
      />
      <Separator />
      <Accordion title="Responsive behaviour">
        Use the region inside the table to scroll wide columns. On narrow
        screens navigation moves to a sheet and form columns stack.
      </Accordion>
    </Card>
  );
}
export function Ledger({ sample }: { sample: Sample }) {
  const [page, go] = useState(1);
  const [query, search] = useState("");
  const [confirmed, filter] = useState(false);
  const rows = sample.transactions.filter(
    (t) =>
      (!confirmed || t.state === "confirmed") &&
      t.reference.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Card className="stack">
      <SearchFilters
        label="Search reference"
        onSearch={(q) => {
          search(q);
          go(1);
        }}
      >
        <Button
          variant="outline"
          aria-pressed={confirmed}
          onClick={() => {
            filter(!confirmed);
            go(1);
          }}
        >
          <SlidersHorizontal />
          {confirmed ? "Show all" : "Confirmed only"}
        </Button>
      </SearchFilters>
      {rows.length ? (
        <>
          <DataTable
            caption="Sandbox transactions"
            rows={rows.slice((page - 1) * 2, page * 2)}
            rowKey={(r) => r.reference}
            columns={{
              Reference: (r) => <code>{r.reference}</code>,
              Repository: () => sample.repository.fullName,
              Status: (r) => <TransactionStatus state={r.state} />,
              Amount: () => <Currency value={sample.bounty.reward} />,
            }}
          />
          <Pagination
            page={page}
            total={Math.ceil(rows.length / 2)}
            onChange={go}
          />
        </>
      ) : (
        <Feedback state="empty">Change your filters.</Feedback>
      )}
    </Card>
  );
}
