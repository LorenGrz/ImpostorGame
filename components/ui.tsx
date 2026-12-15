import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "quiet";
};

/** The one button pair: paper on night for the main action, an outline for the rest. */
export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const look =
    variant === "primary"
      ? "bg-paper text-night disabled:bg-line disabled:text-chalk"
      : "border border-line text-paper disabled:text-chalk/50";
  return (
    <button
      type="button"
      className={`h-14 w-full rounded-2xl px-5 text-lg font-semibold transition-transform duration-150 active:scale-[0.98] disabled:active:scale-100 ${look} ${className}`}
      {...props}
    />
  );
}

export function Section({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold">{title}</h2>
        {aside && <span className="text-sm text-chalk">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

type StepperProps = {
  label: string;
  value: ReactNode;
  onDown: () => void;
  onUp: () => void;
  canDown: boolean;
  canUp: boolean;
};

export function Stepper({
  label,
  value,
  onDown,
  onUp,
  canDown,
  canUp,
}: StepperProps) {
  const step =
    "grid size-12 place-items-center rounded-xl bg-table text-2xl font-medium transition-transform active:scale-95 disabled:opacity-30 disabled:active:scale-100";
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className={step}
        onClick={onDown}
        disabled={!canDown}
        aria-label={`Menos ${label}`}
      >
        −
      </button>
      <output
        aria-label={label}
        className="min-w-24 text-center text-2xl font-bold tabular-nums"
      >
        {value}
      </output>
      <button
        type="button"
        className={step}
        onClick={onUp}
        disabled={!canUp}
        aria-label={`Más ${label}`}
      >
        +
      </button>
    </div>
  );
}

export function Screen({
  top,
  children,
}: {
  top: ReactNode;
  children: ReactNode;
}) {
  // overflow-x-clip: the used card flies past the edge without a sideways scroll.
  return (
    <main className="screen-in mx-auto flex overflow-x-clip min-h-dvh w-full max-w-md flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="flex h-12 items-center justify-between">{top}</div>
      <div className="flex flex-1 flex-col items-center justify-evenly gap-6">
        {children}
      </div>
    </main>
  );
}

export function ExitButton({ onExit }: { onExit: () => void }) {
  return (
    <button
      type="button"
      onClick={onExit}
      className="-ml-3 h-11 rounded-xl px-3 text-chalk transition-transform active:scale-95"
    >
      Salir
    </button>
  );
}
