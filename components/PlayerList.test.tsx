// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Player } from "@/lib/players";
import { PlayerList } from "./PlayerList";

afterEach(cleanup);
const names = (...n: string[]): Player[] =>
  n.map((name, i) => ({ id: i + 1, name }));

describe("PlayerList", () => {
  it("should move a player with the arrow keys on its handle", () => {
    const onChange = vi.fn();
    render(
      <PlayerList
        players={names("Ana", "Beto", "Caro")}
        onChange={onChange}
        feedback={false}
      />,
    );
    fireEvent.keyDown(screen.getByLabelText(/Mover a Ana/), {
      key: "ArrowDown",
    });
    expect(onChange).toHaveBeenCalledWith([
      { id: 2, name: "Beto" },
      { id: 1, name: "Ana" },
      { id: 3, name: "Caro" },
    ]);
  });

  it("should not remove below three players nor add above twenty", () => {
    const { rerender } = render(
      <PlayerList
        players={names("A", "B", "C")}
        onChange={() => {}}
        feedback={false}
      />,
    );
    expect(screen.getByLabelText("Sacar a A")).toHaveProperty("disabled", true);
    rerender(
      <PlayerList
        players={names(...Array.from({ length: 20 }, (_, i) => `P${i}`))}
        onChange={() => {}}
        feedback={false}
      />,
    );
    expect(screen.getByText("Agregar jugador")).toHaveProperty(
      "disabled",
      true,
    );
  });

  it("should rename a player", () => {
    const onChange = vi.fn();
    render(
      <PlayerList
        players={names("Ana", "Beto", "Caro")}
        onChange={onChange}
        feedback={false}
      />,
    );
    fireEvent.change(screen.getByLabelText("Nombre del jugador 2"), {
      target: { value: "Bea" },
    });
    expect(onChange).toHaveBeenCalledWith(names("Ana", "Bea", "Caro"));
  });
});
