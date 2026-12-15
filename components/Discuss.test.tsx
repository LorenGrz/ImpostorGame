// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRound } from "@/lib/round";
import { Discuss } from "./Discuss";

const play = vi.hoisted(() => vi.fn());
vi.mock("@/lib/sound", () => ({ play, buzz: vi.fn() }));

const entry = { word: "Pizza", hint: "Horno", similar: "Empanada" };
const round = createRound(
  { players: ["Ana", "Beto", "Caro"], impostors: 1, hint: "none" },
  entry,
  { id: "comida", name: "Comida", entries: [entry] },
  () => 0,
);

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  play.mockClear();
});

const renderDiscuss = (minutes: number, feedback = true) =>
  render(
    <Discuss
      round={round}
      minutes={minutes}
      feedback={feedback}
      onReveal={() => {}}
      onExit={() => {}}
    />,
  );

describe("Discuss", () => {
  it("should name who starts and wait for a tap before counting", () => {
    renderDiscuss(1);
    expect(screen.getByText("Ana")).toBeTruthy();
    expect(screen.getByText("1:00")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(screen.getByText("1:00")).toBeTruthy();
  });

  it("should count down, pause, add 30 seconds and alert once at the end", () => {
    renderDiscuss(1);
    fireEvent.click(screen.getByLabelText("Arrancar el tiempo"));
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByText("0:50")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Pausar"));
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByText("0:50")).toBeTruthy();
    fireEvent.click(screen.getByText("+30 segundos"));
    expect(screen.getByText("1:20")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Arrancar el tiempo"));
    act(() => {
      vi.advanceTimersByTime(81_000);
    });
    expect(screen.getByText("¡Tiempo!")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(play).toHaveBeenCalledOnce();
  });

  it("should stay silent at the end when sound is off", () => {
    renderDiscuss(1, false);
    fireEvent.click(screen.getByLabelText("Arrancar el tiempo"));
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(screen.getByText("¡Tiempo!")).toBeTruthy();
    expect(play).not.toHaveBeenCalled();
  });

  it("should show no timer when minutes is zero", () => {
    renderDiscuss(0);
    expect(screen.queryByLabelText("Arrancar el tiempo")).toBeNull();
    expect(screen.getByText(/Debatan sin apuro/)).toBeTruthy();
  });
});
