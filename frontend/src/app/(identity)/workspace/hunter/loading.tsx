export default function Loading() {
  return (
    <main className="wrap stack py-8" role="status">
      Loading Hunter workspace…
      <div className="h-44 rounded-xl bg-surface motion-safe:animate-pulse" />
    </main>
  );
}
