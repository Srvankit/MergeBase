"use client";
import { useState } from "react";
import { workflow } from "./content";
export function Checkpoints() {
  const [step, setStep] = useState(0);
  return (
    <div className="checkpoints">
      <div role="group" aria-label="Sample contribution checkpoints">
        {workflow.map(([name], i) => (
          <button
            aria-label={name + " checkpoint"}
            key={name}
            aria-pressed={i === step}
            onClick={() => setStep(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <span className="meta">
          {String(step + 1).padStart(2, "0")} / {workflow.length} · Simulation
        </span>
        <h3>{workflow[step]![0]}</h3>
        <p>{workflow[step]![1]}</p>
      </div>
    </div>
  );
}
