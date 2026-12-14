import "@/styles/globals.css";
import { brand } from "@/config/brand";
import { Shell } from "@/components/layout/shell";
export const metadata = { title: brand.name, description: brand.category };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
