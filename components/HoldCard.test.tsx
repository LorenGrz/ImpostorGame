// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { HoldCard } from "./HoldCard";

beforeAll(() => {
  Element.prototype.setPointerCapture = () => {};
});
afterEach(cleanup);

describe("HoldCard", () => {
  it("should show the word only while the card is held", () => {
    const onOpen = vi.fn();
    render(
      <HoldCard
        card={{ kind: "word", word: "Pizza" }}
        hint="none"
        seen={false}
        onOpen={onOpen}
      />,
    );
    const card = screen.getByRole("button");
    expect(screen.queryByText("Pizza")).toBeNull();
    fireEvent.pointerDown(card, { pointerId: 1 });
    expect(screen.getByText("Pizza")).toBeTruthy();
    expect(onOpen).toHaveBeenCalledOnce();
    fireEvent.pointerUp(card, { pointerId: 1 });
    expect(screen.queryByText("Pizza")).toBeNull();
  });

  it("should tell the impostor and show the clue with its label", () => {
    render(
      <HoldCard
        card={{ kind: "impostor", clue: "Comida" }}
        hint="category"
        seen={false}
        onOpen={() => {}}
      />,
    );
    fireEvent.keyDown(screen.getByRole("button"), { key: " " });
    expect(screen.getByText("Sos el impostor")).toBeTruthy();
    expect(screen.getByText("Temática")).toBeTruthy();
    expect(screen.getByText("Comida")).toBeTruthy();
  });

  it("should ask to tap Listo and still reopen when the card was already seen", () => {
    render(
      <HoldCard
        card={{ kind: "word", word: "Pizza" }}
        hint="none"
        seen
        onOpen={() => {}}
      />,
    );
    expect(screen.getByText("Tocá Listo antes de pasarlo")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("button"), { key: " " });
    expect(screen.getByText("Pizza")).toBeTruthy();
  });
});
