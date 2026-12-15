"use client";
export default function Fallback({ reset }: { reset: () => void }) {
  return (
    <main className="wrap stack py-12">
      <h1>Demo unavailable</h1>
      <button onClick={reset}>Retry</button>
    </main>
  );
}
