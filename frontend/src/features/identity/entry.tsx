import { Logo } from "@/components/shared/logo";
import { ThemePicker } from "@/components/layout/theme";
import Link from "next/link";
export function Circuit({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={compact ? "orbit short" : "orbit"}
      viewBox="0 0 480 320"
      fill="none"
      aria-hidden="true"
    >
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i} style={{ animationDelay: i * 70 + "ms" }}>
          <path
            d={
              "M-15 " +
              (44 + i * 58) +
              " H" +
              (58 + i * 12) +
              " Q" +
              (90 + i * 12) +
              " " +
              (44 + i * 58) +
              " 171 160 H308 Q362 160 405 " +
              (44 + i * 58) +
              " H500"
            }
            stroke="currentColor"
            opacity={i === 2 ? 1 : 0.55}
            strokeWidth="1.7"
          />
          <circle
            cx={44 + i * 10}
            cy={44 + i * 58}
            r={i === 2 ? 7 : 4}
            fill="var(--surface)"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="430" cy={44 + i * 58} r="4" fill="currentColor" />
        </g>
      ))}
      {[100, 81, 61].map((r) => (
        <circle
          key={r}
          cx="240"
          cy="160"
          r={r}
          opacity=".33"
          stroke="currentColor"
          strokeDasharray={r === 81 ? "3 7" : "none"}
        />
      ))}
      <rect
        x="194"
        y="114"
        width="92"
        height="92"
        rx="26"
        fill="var(--surface)"
        stroke="currentColor"
      />
      <g stroke="currentColor" strokeWidth="4" strokeLinecap="round">
        <path d="M224 142 V160 Q224 170 240 176 V187 M256 142 V160 Q256 170 240 176 M240 130 V176" />
        {[224, 240, 256].map((x) => (
          <circle
            cx={x}
            cy={x === 240 ? 130 : 142}
            r="4"
            key={x}
            fill="var(--surface)"
          />
        ))}
      </g>
    </svg>
  );
}
export function Entry({
  children,
  account,
}: {
  children: React.ReactNode;
  account?: React.ReactNode;
}) {
  return (
    <div className="id-page">
      <header className="wrap row justify-between py-5">
        <Link href="/">
          <Logo compact />
        </Link>
        <div className="row">
          <ThemePicker />
          {account}
        </div>
      </header>
      <main className="wrap id-main">{children}</main>
    </div>
  );
}
export function Hero({
  children,
  label,
  tag = "IDENTITY / 01",
}: {
  children: React.ReactNode;
  label: string;
  tag?: string;
}) {
  return (
    <div className="entry-grid appear">
      <aside className="illustration">
        <div className="mono-id">{tag}</div>
        <Circuit />
        <div>
          <h2>
            One identity.
            <br />
            Many ways to <em>contribute.</em>
          </h2>
          <p>Learn a stack, take on a challenge or help a project thrive.</p>
        </div>
      </aside>
      <section className="stack id-form">
        <div className="mono-id">{label}</div>
        {children}
      </section>
    </div>
  );
}
