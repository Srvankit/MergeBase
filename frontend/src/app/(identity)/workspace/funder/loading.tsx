export default function Loading() {
  return (
    <main className="wrap stack py-8" role="status">
      Loading funding records…
      <div className="h-44 rounded-xl bg-surface motion-safe:animate-pulse" />
    </main>
  );
}
