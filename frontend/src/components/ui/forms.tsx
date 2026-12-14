"use client";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff, Search } from "lucide-react";
import { IconButton } from "./core";
export function Label(props: ComponentProps<"label">) {
  return <label className="label row min-h-8" {...props} />;
}
export function Input(props: ComponentProps<"input">) {
  return <input className="field" {...props} />;
}
export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea className="field min-h-24" {...props} />;
}
export function Select(props: ComponentProps<"select">) {
  return <select className="field" {...props} />;
}
export function Checkbox(props: ComponentProps<"input">) {
  return <input type="checkbox" {...props} />;
}
export function Switch(props: ComponentProps<"input">) {
  return <Checkbox role="switch" {...props} />;
}
export function RadioGroup({
  label,
  options,
}: {
  label: string;
  options: string[];
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="row">
        {options.map((o) => (
          <Label key={o}>
            <input name={name} type="radio" value={o} />
            {o}
          </Label>
        ))}
      </div>
    </fieldset>
  );
}
export function SearchInput(props: ComponentProps<"input">) {
  return (
    <div className="relative">
      <Search
        aria-hidden
        size={16}
        className="absolute top-3 left-3 text-secondary-text"
      />
      <Input type="search" className="field pl-9" {...props} />
    </div>
  );
}
export function PasswordInput(props: ComponentProps<"input">) {
  const [show, toggle] = useState(false);
  return (
    <div className="relative">
      <Input
        className="field pr-12"
        type={show ? "text" : "password"}
        {...props}
      />
      <IconButton
        className="absolute top-0 right-0 px-3"
        label={show ? "Hide password" : "Show password"}
        onClick={() => toggle(!show)}
      >
        {show ? <EyeOff /> : <Eye />}
      </IconButton>
    </div>
  );
}
type Association = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (props: Association) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="grid min-w-0 gap-1">
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        "aria-invalid": !!error,
        "aria-describedby": hint || error ? id + "-help" : undefined,
      })}
      <div id={id + "-help"} className="caption">
        {hint}
        {error && (
          <p role="alert" className="text-error">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
