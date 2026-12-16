// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { defaultSettings, type Settings } from "@/lib/storage";
import type { Theme } from "@/lib/words/types";
import { Setup } from "./Setup";

const theme = (id: string): Theme => ({
  id,
  name: id.toUpperCase(),
  entries: [],
});
const themes = [theme("a"), theme("b"), theme("c")];
const base = defaultSettings(themes.map((t) => t.id));

beforeAll(() => {
  window.matchMedia = () => ({ matches: false }) as MediaQueryList;
});
afterEach(cleanup);

const renderSetup = (settings: Settings = base) => {
  const onChange = vi.fn<(s: Settings) => void>();
  render(
    <Setup
      settings={settings}
      themes={themes}
      onChange={onChange}
      onPlay={() => {}}
      onBack={() => {}}
    />,
  );
  return onChange;
};
// The themes row is named by its summary: "Todas (3)", "1 de 3" or "Ninguna".
const themesPanel = (row: HTMLElement) =>
  document.getElementById(row.getAttribute("aria-controls") ?? "")!;
const openThemes = () =>
  fireEvent.click(
    screen.getByRole("button", {
      name: /^(Todas \(\d+\)|Ninguna|\d+ de \d+)$/,
    }),
  );

describe("Setup", () => {
  it("should turn every theme off with Todas, then on one by one", () => {
    const onChange = renderSetup();
    openThemes();
    fireEvent.click(screen.getByRole("button", { name: "Todas" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...base, themes: [] });
    cleanup();
    const next = renderSetup({ ...base, themes: [] });
    expect(
      screen.getByRole("button", { name: "Elegí al menos una temática" }),
    ).toHaveProperty("disabled", true);
    openThemes();
    fireEvent.click(screen.getByRole("button", { name: "B" }));
    expect(next).toHaveBeenLastCalledWith({ ...base, themes: ["b"] });
  });

  it("should turn one theme off when all are on and show each theme's real state", () => {
    const onChange = renderSetup();
    openThemes();
    expect(
      screen.getByRole("button", { name: "B" }).getAttribute("aria-pressed"),
    ).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "B" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...base, themes: ["a", "c"] });
    cleanup();
    const some = renderSetup({ ...base, themes: ["a"] });
    openThemes();
    fireEvent.click(screen.getByRole("button", { name: "Todas" }));
    expect(some).toHaveBeenLastCalledWith({ ...base, themes: ["a", "b", "c"] });
  });

  it("should hide the impostor count when Al azar is on", () => {
    const onChange = renderSetup();
    fireEvent.click(screen.getByRole("button", { name: "Al azar" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...base, impostors: "random" });
    cleanup();
    renderSetup({ ...base, impostors: "random" });
    expect(screen.getByLabelText("impostores").textContent).toBe("?");
    expect(screen.getByLabelText("Más impostores")).toHaveProperty(
      "disabled",
      true,
    );
  });

  it("should explain only the selected hint mode below the options when Parecida is chosen", () => {
    renderSetup({ ...base, hint: "similar" });
    expect(
      screen.getByRole("radiogroup", {
        name: "Pista del impostor",
        description:
          "El impostor recibe una palabra parecida y no sabe que es impostor.",
      }),
    ).toBeTruthy();
    expect(screen.queryByText("El impostor ve solo la temática.")).toBeNull();
  });

  it("should go from one minute down to no timer", () => {
    const onChange = renderSetup({ ...base, minutes: 1 });
    fireEvent.click(screen.getByLabelText("Menos minutos"));
    expect(onChange).toHaveBeenLastCalledWith({ ...base, minutes: 1 - 1 });
    cleanup();
    renderSetup({ ...base, minutes: 0 });
    expect(screen.getByLabelText("minutos").textContent).toBe("Sin timer");
  });

  it("should keep the themes folded into one row until it is opened", () => {
    renderSetup({ ...base, themes: ["a"] });
    const row = screen.getByRole("button", { name: "1 de 3" });
    expect(row.getAttribute("aria-expanded")).toBe("false");
    expect(themesPanel(row).hasAttribute("inert")).toBe(true);
    fireEvent.click(row);
    expect(row.getAttribute("aria-expanded")).toBe("true");
    expect(themesPanel(row).hasAttribute("inert")).toBe(false);
  });

  it("should sum up the themes when all or none are on", () => {
    renderSetup();
    expect(screen.getByRole("button", { name: "Todas (3)" })).toBeTruthy();
    cleanup();
    renderSetup({ ...base, themes: [] });
    expect(screen.getByRole("button", { name: "Ninguna" })).toBeTruthy();
  });
});
