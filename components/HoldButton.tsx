import { useState } from "react";

/** A button that fires only after being held for a moment, so a stray tap can't spoil the round. */
export function HoldButton({
  label,
  onDone,
}: {
  label: string;
  onDone: () => void;
}) {
  const [held, setHeld] = useState(false);
  const release = () => setHeld(false);
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setHeld(true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          setHeld(true);
        }
      }}
      onKeyUp={release}
      onBlur={release}
      onContextMenu={(e) => e.preventDefault()}
      className="relative h-14 w-full touch-none overflow-hidden rounded-2xl border border-coral text-lg font-semibold text-coral select-none [-webkit-touch-callout:none]"
    >
      <span
        aria-hidden
        onTransitionEnd={() => held && onDone()}
        className={`absolute inset-y-0 left-0 bg-coral ${
          held ? "w-full transition-[width] duration-700 ease-linear" : "w-0"
        }`}
      />
      <span
        className={`relative transition-colors ${held ? "text-night" : ""}`}
      >
        {label}
      </span>
    </button>
  );
}
