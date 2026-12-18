import { Network } from "./network";
import { brand } from "@/config/brand";
import {
  GitMerge,
  GitPullRequest,
  BookMarked,
  ShieldCheck,
} from "lucide-react";
import type { Sample } from "@/features/preview/samples";
import { formatMoney } from "@/lib/money";
const traces = [
  "M-40 140L114 217Q126 223 138 217L221 175",
  "M70 500L70 414Q70 398 86 390L257 305",
  "M640 75L482 154Q465 163 465 185V213Q465 226 445 236L382 268",
  "M642 408L501 338Q486 330 470 338L392 377",
  "M220 22V114Q220 128 234 135L298 167",
  "M318 530V427Q318 417 337 408L387 383",
  "M-12 302L85 350Q100 357 113 350L223 295",
  "M608 231L549 261Q536 267 536 278V305L602 338",
];
export function Circuit({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 600 520" className="circuit" aria-hidden="true">
      <defs>
        <pattern
          id={id + "grid"}
          width="48"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0L48 24M48 0L0 24"
            stroke="currentColor"
            opacity=".09"
            strokeWidth=".7"
          />
          <circle cx="24" cy="12" r="1" fill="currentColor" opacity=".28" />
        </pattern>
        <linearGradient id={id + "face"} x2=".9" y2="1">
          <stop stopColor="var(--plate)" />
          <stop offset="1" stopColor="var(--surface)" />
        </linearGradient>
        <linearGradient id={id + "edge"}>
          <stop stopColor="var(--surface)" />
          <stop offset=".48" stopColor="var(--primary)" />
          <stop offset=".52" stopColor="var(--plate)" />
          <stop offset="1" stopColor="var(--background)" />
        </linearGradient>
        <filter id={id + "light"} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <rect width="600" height="520" fill={"url(#" + id + "grid)"} />
      {traces.map((d, i) => (
        <g key={d} fill="none" stroke="currentColor">
          <path d={d} opacity=".45" />
          <path
            d={d}
            pathLength="100"
            className="signal"
            strokeWidth="2.5"
            style={{ animationDelay: i * 0.14 + "s" }}
          />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={"translate(300 " + (328 - 66 * i) + ")"}>
          <g className="chip" style={{ animationDelay: i * 0.15 + "s" }}>
            <path
              d="M-151 0V15Q-151 21 -140 27L-15 90Q0 97 15 90L140 27Q151 21 151 15V0"
              fill={"url(#" + id + "edge)"}
              stroke="currentColor"
            />
            <path
              d="M-140 -10L-15 -73Q0 -80 15 -73L140 -10Q163 0 140 11L15 74Q0 81 -15 74L-140 11Q-163 0 -140 -10Z"
              fill={"url(#" + id + "face)"}
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M-132 0L0 -66L132 0L0 66Z"
              fill={"url(#" + id + "grid)"}
              stroke="currentColor"
              opacity=".6"
            />
            {Array.from({ length: 12 }, (_, j) => (
              <path
                key={j}
                d={"M" + (30 + j * 8) + " " + (72 - j * 4) + "v7"}
                stroke="currentColor"
                opacity=".75"
              />
            ))}
            {i === 2 ? (
              <g transform="matrix(3.4 1.7 -3.4 1.7 0 -61)">
                <path d={brand.mark} fill="currentColor" />
                <path
                  d={brand.mark}
                  transform="translate(-1.3 -1.3)"
                  fill="var(--shine)"
                />
              </g>
            ) : (
              <path
                d="M-132 0L0 66L132 0"
                stroke="currentColor"
                fill="none"
                strokeWidth="13"
                filter={"url(#" + id + "light)"}
              />
            )}
          </g>
        </g>
      ))}
      {[
        [114, 217],
        [465, 181],
        [86, 390],
        [501, 338],
        [220, 90],
        [318, 451],
        [536, 278],
      ].map(([x, y], i) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"}>
          <circle
            r="13"
            fill="currentColor"
            className="pulse"
            style={{ animationDelay: i * 0.25 + "s" }}
          />
          <circle
            r="5"
            stroke="var(--background)"
            strokeWidth="2"
            fill="var(--shine)"
          />
        </g>
      ))}
    </svg>
  );
}
export function HeroArt({ sample: s }: { sample: Sample }) {
  return (
    <figure
      className="instrument"
      aria-label="Illustrative contribution diagram"
    >
      <Network />
      <a href="#workflow" className="pin repo">
        <BookMarked />
        {s.repository.fullName}
      </a>
      <a href="#workflow" className="pin pull">
        <GitPullRequest />
        PR #{s.pull}
      </a>
      <a href="#workflow" className="pin reward">
        <span className="text-primary font-semibold">
          {formatMoney(s.bounty.reward)}
        </span>{" "}
        Funded
      </a>
      <a href="#workflow" className="pin merge">
        <GitMerge />
        Review <ShieldCheck /> Evidence
      </a>
      <figcaption>Illustration · Sample data</figcaption>
    </figure>
  );
}
