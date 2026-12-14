import "@/styles/globals.css";
import { brand } from "@/config/brand";
import { Themes } from "@/components/layout/theme";
export const metadata = {
  icons: { icon: "/mark.svg" },
  title: brand.name,
  description: brand.category,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Themes>{children}</Themes>
      </body>
    </html>
  );
}
