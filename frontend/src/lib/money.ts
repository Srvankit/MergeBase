import type { Money } from "../types/domain";
export function formatMoney({ currency, minorUnits }: Money) {
  if (!Number.isSafeInteger(minorUnits) || !/^[A-Z]{3}$/.test(currency))
    throw new RangeError("Expected safe minor units and a currency code");
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  });
  const digits = formatter.resolvedOptions().maximumFractionDigits ?? 0;
  const amount = BigInt(Math.abs(minorUnits));
  const scale = 10n ** BigInt(digits);
  const fraction = String(amount % scale).padStart(digits, "0");
  return (
    (minorUnits < 0 ? "-" : "") +
    formatter
      .formatToParts(amount / scale)
      .map((p) => (p.type === "fraction" ? fraction : p.value))
      .join("")
  );
}
