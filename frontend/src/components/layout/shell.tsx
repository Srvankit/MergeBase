import { GitMerge, Terminal } from "lucide-react";
import { brand } from "@/config/brand";
import { previewLabel } from "@/config/environment";
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-svh max-w-6xl flex-col px-6 sm:px-12">
      <header className="flex items-center justify-between gap-4 border-b border-border py-6">
        <div className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <GitMerge
            aria-hidden
            className="size-8 rounded-lg bg-primary p-1.5 text-primary-foreground"
          />
          {brand.name}
        </div>
        <span className="flex items-center gap-2 break-all font-mono text-xs text-secondary-text">
          <Terminal aria-hidden size={15} />
          {previewLabel}
        </span>
      </header>
      <main className="my-auto py-14">{children}</main>
      <footer className="flex flex-wrap justify-between gap-3 border-t border-border py-6 text-sm text-secondary-text">
        <span>{brand.tagline}</span>
        <span className="font-mono text-xs">Development build</span>
      </footer>
    </div>
  );
}
