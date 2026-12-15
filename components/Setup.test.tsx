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
    />,
  );
  return onChange;
};

describe("Setup", () => {
  it("should turn every theme off with Todas, then on one by one", () => {
    const onChange = renderSetup();
    fireEvent.click(screen.getByRole("button", { name: "Todas" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...base, themes: [] });
    cleanup();
    const next = renderSetup({ ...base, themes: [] });
    expect(
      screen.getByRole("button", { name: "Elegí al menos una temática" }),
    ).toHaveProperty("disabled", true);
    fireEvent.click(screen.getByRole("button", { name: "B" }));
    expect(next).toHaveBeenLastCalledWith({ ...base, themes: ["b"] });
  });

  it("should turn one theme off when all are on and show each theme's real state", () => {
    const onChange = renderSetup();
    expect(
      screen.getByRole("button", { name: "B" }).getAttribute("aria-pressed"),
    ).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "B" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...base, themes: ["a", "c"] });
    cleanup();
    const some = renderSetup({ ...base, themes: ["a"] });
    fireEvent.click(screen.getByRole("button", { name: "Todas" }));
    expect(some).toHaveBeenLastCalledWith({ ...base, themes: ["a", "b", "c"] });
  });

  it("should keep an adult theme out of Todas and let the group opt in", () => {
    const adult: Theme = { ...theme("x"), name: "Picante +18", adult: true };
    const withAdult = [...themes, adult];
    const onChange = vi.fn<(s: Settings) => void>();
    render(
      <Setup
        settings={base}
        themes={withAdult}
        onChange={onChange}
        onPlay={() => {}}
      />,
    );
    const picante = screen.getByRole("button", { name: "Picante +18" });
    expect(picante.getAttribute("aria-pressed")).toBe("false");
    expect(
      screen
        .getByRole("button", { name: "Todas" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    fireEvent.click(picante);
    expect(onChange).toHaveBeenLastCalledWith({
      ...base,
      themes: ["a", "b", "c", "x"],
    });
  });

  it("should count only the regular themes when an adult one is on", () => {
    render(
      <Setup
        settings={{ ...base, themes: ["a", "b", "c", "x"] }}
        themes={[...themes, { ...theme("x"), adult: true }]}
        onChange={() => {}}
        onPlay={() => {}}
      />,
    );
    expect(screen.getByText("3 de 3")).toBeTruthy();
  });

  it("should leave an opted-in adult theme alone when Todas turns off", () => {
    const adult: Theme = { ...theme("x"), adult: true };
    const onChange = vi.fn<(s: Settings) => void>();
    render(
      <Setup
        settings={{ ...base, themes: ["a", "b", "c", "x"] }}
        themes={[...themes, adult]}
        onChange={onChange}
        onPlay={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Todas" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...base, themes: ["x"] });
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

  it("should go from one minute down to no timer", () => {
    const onChange = renderSetup({ ...base, minutes: 1 });
    fireEvent.click(screen.getByLabelText("Menos minutos"));
    expect(onChange).toHaveBeenLastCalledWith({ ...base, minutes: 1 - 1 });
    cleanup();
    renderSetup({ ...base, minutes: 0 });
    expect(screen.getByLabelText("minutos").textContent).toBe("Sin timer");
  });
});
