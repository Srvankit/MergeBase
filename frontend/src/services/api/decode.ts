export function requireValue(valid: unknown): asserts valid {
  if (!valid) throw Error("Invalid service representation");
}
export function uuid(value: unknown) {
  requireValue(
    typeof value === "string" &&
      /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(value),
  );
  return value;
}
export function opportunity(value: unknown) {
  requireValue(
    typeof value === "string" &&
      /^(funded|discover|requested|practice)-/.test(value),
  );
  uuid(value.slice(value.indexOf("-") + 1));
  return value;
}
export function natural(value: unknown, min = 0) {
  requireValue(
    typeof value === "number" && Number.isSafeInteger(value) && value >= min,
  );
  return value;
}
export function validator(value: unknown) {
  requireValue(
    typeof value === "string" && /^"[\x21\x23-\x7e]{1,512}"$/.test(value),
  );
  return value;
}
export function instant(value: unknown) {
  requireValue(
    typeof value === "string" &&
      /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{1,9})?Z$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 19) === value.slice(0, 19),
  );
  return value;
}
// PostgreSQL jsonb serializes timestamptz using the connection's offset.
export function databaseInstant(value: unknown) {
  requireValue(typeof value === "string");
  const offset = /[+-](?:0\d|1[0-4]):[0-5]\d$/.exec(value);
  if (!offset) return instant(value);
  instant(value.slice(0, -6) + "Z");
  requireValue(Number.isFinite(Date.parse(value)));
  return new Date(value).toISOString();
}
export function choice<const T extends readonly string[]>(
  value: unknown,
  options: T,
): T[number] {
  requireValue(typeof value === "string" && options.includes(value));
  return value;
}
export function record(value: unknown): Record<string, unknown> {
  requireValue(
    value !== null && typeof value === "object" && !Array.isArray(value),
  );
  return value as Record<string, unknown>;
}
