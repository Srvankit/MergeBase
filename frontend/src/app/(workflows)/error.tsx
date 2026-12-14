"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <div role="alert">
      Workspace unavailable. <button onClick={reset}>Retry</button>
    </div>
  );
}
