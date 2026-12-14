"use client";
import { ThemeProvider, useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";
import { useSyncExternalStore } from "react";
const subscribe = () => () => {};
export function Themes({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      defaultTheme="dark"
      attribute="data-theme"
      storageKey="mergebase-theme"
    >
      {children}
    </ThemeProvider>
  );
}
export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return (
    <div
      role="group"
      aria-label="Appearance"
      className="inline-flex rounded-lg border bg-surface p-0.5"
    >
      {(
        [
          ["dark", Moon],
          ["light", Sun],
          ["system", Monitor],
        ] as const
      ).map(([value, Icon]) => (
        <button
          key={value}
          className="item min-h-9 px-2.5"
          aria-label={value + " theme"}
          title={value + " theme"}
          aria-pressed={ready && theme === value}
          onClick={() => setTheme(value)}
        >
          <Icon aria-hidden />
        </button>
      ))}
    </div>
  );
}
