export function EmptyTrace({
  kind,
}: {
  kind: "work" | "funding" | "review" | "inbox";
}) {
  const glyph = {
    work: "M42 33V17m0 9q11 0 11-10",
    funding: "M37 22h22v12H37zM41 18h14",
    review: "M38 26h20m-20 6h12m-12-12h20",
    inbox: "M35 19h26v16H35zM35 19l13 10 13-10",
  };
  return (
    <svg
      aria-hidden="true"
      width="96"
      height="54"
      viewBox="0 0 96 54"
      fill="none"
      stroke="currentColor"
      className="empty-trace"
    >
      <path d="M1 26h94M10 15h10l10 11m36 0 10 11h10" strokeDasharray="3 3" />
      <circle
        cx="48"
        cy="27"
        r="24"
        fill="var(--surface)"
        stroke="var(--border)"
      />
      <path
        strokeWidth="1.7"
        strokeLinejoin="round"
        strokeLinecap="round"
        d={glyph[kind]}
      />
    </svg>
  );
}
