// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstallButton } from "./InstallButton";

afterEach(cleanup);

const standalone = (on: boolean) => {
  window.matchMedia = () => ({ matches: on }) as MediaQueryList;
};
// jsdom's navigator fields are prototype getters: shadow them on the instance.
const device = (
  userAgent: string,
  platform: string,
  maxTouchPoints: number,
) => {
  for (const [k, value] of Object.entries({
    userAgent,
    platform,
    maxTouchPoints,
  }))
    Object.defineProperty(navigator, k, { value, configurable: true });
};

describe("InstallButton", () => {
  it("should say the app is already installed when it runs standalone", () => {
    standalone(true);
    render(<InstallButton />);
    expect(screen.getByText(/Ya la tenés instalada/)).toBeTruthy();
  });

  it("should open the browser's installer when it offered one", () => {
    standalone(false);
    render(<InstallButton />);
    const prompt = vi.fn(() => Promise.resolve());
    act(() => {
      window.dispatchEvent(
        Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
          prompt,
        }),
      );
    });
    fireEvent.click(screen.getByRole("button", { name: "Instalar como app" }));
    expect(prompt).toHaveBeenCalledOnce();
  });

  it("should show the Safari steps on an iPhone", () => {
    standalone(false);
    device("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)", "iPhone", 5);
    render(<InstallButton />);
    fireEvent.click(screen.getByRole("button", { name: "Instalar como app" }));
    expect(screen.getByText(/tocá Compartir/)).toBeTruthy();
  });

  it("should point to the browser menu elsewhere", () => {
    standalone(false);
    device("Mozilla/5.0 (X11; Linux x86_64) Firefox/140.0", "Linux", 0);
    render(<InstallButton />);
    fireEvent.click(screen.getByRole("button", { name: "Instalar como app" }));
    expect(screen.getByText(/menú del navegador/)).toBeTruthy();
  });
});
