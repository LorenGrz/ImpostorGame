import { useState, type CSSProperties } from "react";
import type { Card, HintMode } from "@/lib/round";

type Props = {
  card: Card;
  hint: HintMode;
  /** Already opened: closed, it asks for "Listo" so the next player does not open this same card. */
  seen: boolean;
  /** Called on every press; the screen enables "next" after the first. */
  onOpen: () => void;
};

/** Longest word sets the type size, so "Dulce de leche" and "Sol" both fill the card. */
const lenOf = (text: string) =>
  Math.max(4, ...text.split(" ").map((w) => w.length));

/** The secret shows only while a finger (or Space/Enter) holds the card down. */
export function HoldCard({ card, hint, seen, onOpen }: Props) {
  const [held, setHeld] = useState(false);
  const open = () => {
    if (held) return;
    setHeld(true);
    onOpen();
  };
  const close = () => setHeld(false);

  return (
    <button
      type="button"
      aria-label={
        held
          ? undefined
          : seen
            ? "Tocá Listo antes de pasarlo, o mantené apretado para ver tu palabra otra vez"
            : "Mantené apretado para ver tu palabra"
      }
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        open();
      }}
      onPointerUp={close}
      onPointerCancel={close}
      onLostPointerCapture={close}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          open();
        }
      }}
      onKeyUp={close}
      onBlur={close}
      onContextMenu={(e) => e.preventDefault()}
      className={`@container relative aspect-[5/7] w-full max-w-[19rem] touch-none overflow-hidden rounded-[1.75rem] select-none [-webkit-touch-callout:none] transition-[transform,box-shadow] duration-200 ease-out-soft ${
        held
          ? "scale-[1.03] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]"
          : "shadow-[0_12px_30px_-18px_rgba(0,0,0,0.9)]"
      } ${!held ? "bg-paper" : card.kind === "impostor" ? "bg-coral" : "bg-sage"}`}
    >
      {held ? (
        <Face card={card} hint={hint} />
      ) : (
        <span className="card-back absolute inset-0 flex flex-col items-center justify-center gap-6 text-night">
          <span className="thumb size-20 rounded-full border-2 border-night/40" />
          <span className="text-lg font-semibold">
            {seen ? "Tocá Listo antes de pasarlo" : "Mantené apretado"}
          </span>
        </span>
      )}
    </button>
  );
}

function Face({ card, hint }: { card: Card; hint: HintMode }) {
  if (card.kind === "word")
    return (
      <span className="word-in absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-night">
        <span className="text-base text-night/60">Tu palabra</span>
        <span
          style={{ "--len": lenOf(card.word) } as CSSProperties}
          className="text-[min(24cqi,calc(190cqi/var(--len)))] leading-[0.95] font-extrabold tracking-tight text-balance [font-stretch:80%]"
        >
          {card.word}
        </span>
      </span>
    );
  return (
    <span className="word-in absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-paper">
      <span className="text-[17cqi] leading-[0.95] font-extrabold tracking-tight text-balance [font-stretch:80%]">
        Sos el impostor
      </span>
      {card.clue && (
        <span className="flex flex-col items-center gap-1">
          <span className="text-base text-paper/75">
            {hint === "category" ? "Temática" : "Pista"}
          </span>
          <span className="text-[10cqi] leading-tight font-bold text-balance">
            {card.clue}
          </span>
        </span>
      )}
    </span>
  );
}
