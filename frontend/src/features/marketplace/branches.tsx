export function Branches() {
  return (
    <svg
      aria-hidden
      className="market-graph"
      viewBox="0 0 360 132"
      fill="none"
      stroke="currentColor"
    >
      <path d="M0 100H360M0 32H96C140 32 145 100 190 100M100 100C154 100 153 58 205 58H360M204 58C255 58 260 18 304 18H360" />
      {[
        [45, 32],
        [96, 32],
        [70, 100],
        [190, 100],
        [255, 100],
        [330, 100],
        [205, 58],
        [280, 58],
        [304, 18],
      ].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="5"
          fill="var(--background)"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}
