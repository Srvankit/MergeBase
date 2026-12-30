import Link from "next/link";

import { ArrowUpRight, Menu } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ThemePicker } from "./theme";
import { Dialog, DialogClose, Popover } from "@/components/ui/interactive";
import { Button, IconButton } from "@/components/ui/core";
import { brand } from "@/config/brand";
import { navigation, footerLinks } from "@/config/public";
function destination(id: string) {
  if (id === "companies") return "/business";
  if (id === "talent") return "/talent";
  if (id === "learn") return "/learn";
  if (id === "discover") return "/marketplace?category=discover";
  if (id === "bounties") return "/marketplace?category=funded";
  return "/#" + id;
}
type Section = (typeof navigation)[number][1];
function Nav({
  mobile = false,
  section,
}: {
  mobile?: boolean;
  section?: Section;
}) {
  return (
    <nav
      aria-label="Product overview"
      className="flex flex-col lg:flex-row lg:gap-1"
    >
      {navigation.map(([text, id]) => {
        const link = (
          <a
            key={id}
            aria-current={id === section ? "page" : undefined}
            className="item secondary hover:text-foreground"
            href={destination(id)}
          >
            {text}
          </a>
        );
        return mobile ? (
          <DialogClose key={id} asChild>
            {link}
          </DialogClose>
        ) : (
          link
        );
      })}
    </nav>
  );
}
function Start() {
  return (
    <a href="/marketplace" className="action" data-look="primary">
      Get started <ArrowUpRight aria-hidden />
    </a>
  );
}
export function Shell({
  children,
  auth,
  section,
}: {
  children: React.ReactNode;
  section?: Section;
  auth?: React.ReactNode;
}) {
  const account = auth ?? (
    <Link className="action" data-look="outline" href="/workspace">
      Workspace
    </Link>
  );
  return (
    <div className="public">
      <a
        href="#main"
        tabIndex={0}
        className="fixed top-3 left-3 z-(--floating) -translate-y-[calc(100%+2rem)] rounded-lg border bg-background px-4 py-2 focus:translate-y-0"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-(--sticky) border-b bg-background">
        <div className="wrap flex min-h-(--public) items-center justify-between gap-2">
          <Link href="/" className="flex">
            <Logo compact />
          </Link>
          <div className="hidden lg:flex">
            <Nav section={section} />
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden xl:block">
              <ThemePicker />
            </div>
            <div className="hidden lg:block">{account}</div>
            <div className="hidden min-[480px]:block">
              <Start />
            </div>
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
                <Nav mobile section={section} />
                <ThemePicker />
                {account}
                <DialogClose asChild>
                  <a className="action" data-look="primary" href="/marketplace">
                    Get started
                  </a>
                </DialogClose>
              </Dialog>
            </div>
            <div className="hidden lg:block xl:hidden">
              <Popover
                title="Appearance"
                trigger={<Button variant="ghost">Theme</Button>}
              >
                <ThemePicker />
              </Popover>
            </div>
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="wrap py-14">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Logo compact />
            <p className="secondary mt-3">{brand.tagline}</p>
          </div>
          {Object.entries(footerLinks).map(([title, links]) => (
            <nav aria-label={title} key={title}>
              <strong>{title}</strong>
              {links.map(([label, id]) => (
                <a
                  className="secondary block py-2 hover:text-primary"
                  key={id}
                  href={destination(id)}
                >
                  {label}
                </a>
              ))}
            </nav>
          ))}
          <div>
            <strong>Legal</strong>
            <p className="secondary py-2">Terms & privacy</p>
            <span className="caption">Coming soon</span>
          </div>
        </div>
        <div className="row mt-10 justify-between border-t pt-6">
          <span className="caption">
            © {new Date().getUTCFullYear()} {brand.name}
          </span>
          <ThemePicker />
        </div>
      </footer>
    </div>
  );
}
