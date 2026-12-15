import "@/styles/globals.css";
import localFont from "next/font/local";
import { brand } from "@/config/brand";
import { SessionSync } from "@/features/identity/account";
import { Themes } from "@/components/layout/theme";
const sans = localFont({
  src: "../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--geist",
});
const mono = localFont({
  src: "../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--jetbrains",
  preload: false,
});
export const metadata = {
  icons: { icon: "/mark.svg" },
  title: brand.name,
  description: brand.category,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={sans.variable + " " + mono.variable}
      suppressHydrationWarning
    >
      <body>
        <Themes>
          <SessionSync />
          {children}
        </Themes>
      </body>
    </html>
  );
}
