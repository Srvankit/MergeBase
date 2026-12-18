export function Network() {
  return (
    <svg
      aria-hidden="true"
      className="circuit network"
      viewBox="0 0 600 520"
      fill="none"
    >
      <defs>
        <pattern
          id="junctions"
          width="30"
          height="30"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1" fill="currentColor" opacity=".35" />
        </pattern>
        <linearGradient id="spine" x2="1" y2="1">
          <stop stopColor="var(--shine)" />
          <stop offset="1" stopColor="var(--primary)" />
        </linearGradient>
      </defs>
      <rect width="600" height="520" fill="url(#junctions)" />
      {Array.from({ length: 17 }, (_, i) => (
        <path
          key={i}
          transform={"translate(0 " + (i - 8) * 7 + ")"}
          d="M0 112H112C212 112 176 260 300 260S388 408 488 408H600"
          stroke="currentColor"
          opacity={i === 8 ? 1 : 0.17}
        />
      ))}
      {[
        "M0 112H112C212 112 176 260 300 260S388 408 488 408H600",
        "M0 390H108C208 390 172 260 300 260S392 146 490 146H600",
        "M0 260H600",
        "M300 260V190Q300 156 334 156H349Q380 156 380 125V0",
        "M300 260V340Q300 370 268 370H248Q216 370 216 402V520",
      ].map((d, i) => (
        <g key={d}>
          <path d={d} stroke="currentColor" strokeWidth="1.5" opacity=".53" />
          <path
            d={d}
            className="signal"
            pathLength="100"
            stroke="url(#spine)"
            strokeWidth="3"
            style={{ animationDelay: i * 0.16 + "s" }}
          />
        </g>
      ))}
      {[
        [108, 112],
        [108, 390],
        [490, 146],
        [488, 408],
        [380, 96],
        [216, 435],
        [132, 260],
        [470, 260],
      ].map(([x, y]) => (
        <g
          key={x + "-" + y}
          transform={"translate(" + x + " " + y + ")"}
          stroke="currentColor"
        >
          <circle r="14" className="pulse" />
          <circle r="6" fill="var(--background)" strokeWidth="2" />
        </g>
      ))}
      <g transform="translate(300 260)">
        {[120, 104, 88].map((r, i) => (
          <circle
            key={r}
            r={r}
            stroke="currentColor"
            opacity={0.22 + i * 0.13}
            strokeDasharray={i === 1 ? "2 6" : undefined}
          />
        ))}
        <g className="chip">
          <rect
            x="-63"
            y="-63"
            width="126"
            height="126"
            rx="32"
            transform="rotate(45)"
            fill="var(--surface)"
            stroke="url(#spine)"
            strokeWidth="2"
          />
          <rect
            x="-54"
            y="-54"
            width="108"
            height="108"
            rx="25"
            transform="rotate(45)"
            fill="var(--tint)"
            stroke="currentColor"
          />
          <path
            d="M-23 -22V3Q-23 17 0 17T23 3V-22M0 17V38M0 -25V17"
            stroke="url(#spine)"
            strokeWidth="7"
          />
          {[-23, 0, 23].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="-26"
              r="7"
              stroke="var(--shine)"
              strokeWidth="4"
              fill="var(--surface)"
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
