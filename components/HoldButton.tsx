import { useEffect, useRef, useState } from "react";

export const HOLD_MS = 700;

/** A button that fires only after being held for HOLD_MS, so a stray tap can't spoil the round. */
export function HoldButton({
  label,
  onDone,
}: {
  label: string;
  onDone: () => void;
}) {
  const [held, setHeld] = useState(false);
  // The timer, not the fill animation, decides: reduced motion shortens the animation, never the hold.
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // A pending hold must not fire after its screen is gone (e.g. "Salir" tapped with another finger).
  useEffect(() => {
    const t = timer;
    return () => clearTimeout(t.current);
  }, []);
  const press = () => {
    if (held) return;
    setHeld(true);
    timer.current = setTimeout(onDone, HOLD_MS);
  };
  const release = () => {
    clearTimeout(timer.current);
    setHeld(false);
  };
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        press();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          press();
        }
      }}
      onKeyUp={release}
      onBlur={release}
      onContextMenu={(e) => e.preventDefault()}
      className="relative h-14 w-full touch-none overflow-hidden rounded-2xl border border-coral text-lg font-semibold text-coral select-none [-webkit-touch-callout:none]"
    >
      <span
        aria-hidden
        style={{ transitionDuration: held ? `${HOLD_MS}ms` : "0ms" }}
        className={`absolute inset-y-0 left-0 bg-coral transition-[width] ease-linear ${
          held ? "w-full" : "w-0"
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
