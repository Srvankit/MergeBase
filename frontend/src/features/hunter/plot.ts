/** Coordinates are percentages. Keep ledger values unchanged for inspection. */
export function projectEvents<T extends { p: { at: number }; total: number }>(
  series: readonly T[],
  start: number,
  end: number,
) {
  const peak = series.at(-1)?.total || 1;
  return series.map((event) => ({
    ...event,
    x: end === start ? 100 : (100 * (event.p.at - start)) / (end - start),
    y: 100 - (100 * event.total) / peak,
  }));
}
export function stepPath(points: readonly { x: number; y: number }[]) {
  return points.length
    ? "M0 100 " +
        points.map(({ x, y }) => "H" + x + "V" + y).join(" ") +
        " H100"
    : "";
}
