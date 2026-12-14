import { brand } from "@/config/brand";
export function Logo({
  icon = false,
  mono = false,
  compact = false,
}: {
  icon?: boolean;
  mono?: boolean;
  compact?: boolean;
}) {
  return (
    <span
      className={
        "inline-flex items-center gap-2 font-semibold tracking-[-.045em] " +
        (compact ? "text-lg" : "text-2xl")
      }
    >
      <svg
        role="img"
        aria-label={icon ? brand.name : undefined}
        aria-hidden={!icon}
        className={mono ? "" : "text-primary"}
        width={compact ? 26 : 34}
        viewBox="0 0 32 32"
        fill="currentColor"
      >
        <path d={brand.mark} />
      </svg>
      {!icon && brand.name}
    </span>
  );
}
