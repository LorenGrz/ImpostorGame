// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Out } from "./Out";

afterEach(cleanup);

type Props = Parameters<typeof Out>[0];
const renderOut = (props: Partial<Props>) => {
  const all: Props = {
    name: "Beto",
    wasImpostor: false,
    impostorsLeft: 1,
    onContinue: vi.fn(),
    ...props,
  };
  render(<Out {...all} />);
  return all;
};

describe("Out", () => {
  it("should say right away that a civilian was out and the game goes on", () => {
    const { onContinue } = renderOut({});
    expect(screen.getByText("Beto era civil")).toBeTruthy();
    expect(
      screen.getByText("Eliminaron a un civil. El juego sigue."),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Seguir debatiendo" }));
    expect(onContinue).toHaveBeenCalledOnce();
  });

  it("should say how many impostors are left when one is caught", () => {
    renderOut({ wasImpostor: true, impostorsLeft: 1 });
    expect(screen.getByText("¡Beto era impostor!")).toBeTruthy();
    expect(screen.getByText("Queda 1")).toBeTruthy();
  });

  it("should keep the count secret when the group chose not to know", () => {
    renderOut({ wasImpostor: true, impostorsLeft: null });
    expect(screen.getByText("¿Habrá otro?")).toBeTruthy();
  });
});
