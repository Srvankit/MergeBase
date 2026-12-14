import { Shell } from "@/components/layout/shell";
import { brand } from "@/config/brand";
import { getPreview } from "@/features/preview";
export default async function Home() {
  const preview = await getPreview();
  return (
    <Shell>
      <div className="grid items-center gap-8 md:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-primary">
            <span className="h-px w-7 bg-primary" />
            {preview.code} / {preview.title}
          </p>
          <h1 className="max-w-[9em] text-[clamp(2.25rem,6vw,4.75rem)] leading-[1.04] font-semibold tracking-[-0.055em]">
            {brand.headline}
          </h1>
          <p className="mt-6 text-lg text-secondary-text">{brand.category}</p>
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 360 320"
          className="graph mx-auto w-full max-w-96 max-md:max-h-48 fill-background stroke-border"
          strokeWidth="3"
        >
          <path d="M100 0V320M180 0V320M260 0V320M20 0V110Q20 140 50 140H70Q100 140 100 170M340 320V220Q340 180 300 180H260" />
          <g className="stroke-primary">
            <path
              fill="none"
              d="M100 40V280M100 220C100 160 260 200 260 120V60"
            />
            {[
              [100, 80],
              [100, 220],
              [260, 60],
              [260, 130],
            ].map(([x, y]) => (
              <circle key={y} cx={x} cy={y} r="10" />
            ))}
            <circle cx="100" cy="220" r="4" className="fill-primary" />
          </g>
          <circle cx="180" cy="100" r="8" />
          <circle cx="260" cy="240" r="8" />
        </svg>
      </div>
    </Shell>
  );
}
