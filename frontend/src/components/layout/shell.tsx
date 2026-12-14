import Link from "next/link";
import { Menu } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ThemePicker } from "./theme";
import { Dialog } from "@/components/ui/interactive";
import { IconButton } from "@/components/ui/core";
import { brand } from "@/config/brand";
import { previewLabel } from "@/config/environment";
function PublicNav() {
  return (
    <nav
      aria-label="Planned destinations"
      className="flex flex-col gap-3 lg:flex-row lg:items-center"
    >
      {["Discover", "Bounties", "Learn", "Talent", "For Companies"].map((x) => (
        <span className="secondary" aria-disabled key={x}>
          {x}
        </span>
      ))}
      <span className="caption rounded border px-2 py-1">Coming soon</span>
    </nav>
  );
}
export function Shell({
  children,
  auth,
}: {
  children: React.ReactNode;
  auth?: React.ReactNode;
}) {
  return (
    <div className="wrap flex min-h-svh flex-col">
      <header className="row min-h-(--public) justify-between border-b py-2">
        <Link href="/" className="hidden sm:flex">
          <Logo compact />
        </Link>
        <span className="sm:hidden">
          <Logo icon />
        </span>
        <div className="hidden lg:flex">
          <PublicNav />
        </div>
        <div className="row">
          <ThemePicker />
          {auth}
          <div className="lg:hidden">
            <Dialog
              sheet
              title="Navigation"
              trigger={
                <IconButton label="Open navigation">
                  <Menu />
                </IconButton>
              }
            >
              <PublicNav />
            </Dialog>
          </div>
        </div>
      </header>
      <main className="my-auto py-14">{children}</main>
      <footer className="row justify-between border-t py-6 secondary">
        <span>{brand.tagline}</span>
        <span className="meta">{previewLabel}</span>
      </footer>
    </div>
  );
}
