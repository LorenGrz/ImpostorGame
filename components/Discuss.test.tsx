// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { eliminate, startGame, type Game } from "@/lib/game";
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

const renderDiscuss = (
  minutes: number,
  feedback = true,
  game: Game = startGame(round),
  onVote = () => {},
) =>
  render(
    <Discuss
      game={game}
      starter={0}
      minutes={minutes}
      feedback={feedback}
      onVote={onVote}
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

  it("should list who is out and their role when someone was voted out", () => {
    const civilian = round.impostors.includes(1) ? 2 : 1;
    renderDiscuss(0, true, eliminate(startGame(round), civilian).game);
    expect(
      screen.getByText(`Afuera: ${round.players[civilian]} (civil)`),
    ).toBeTruthy();
  });

  it("should go to the vote when the group taps Votar", () => {
    const onVote = vi.fn();
    renderDiscuss(0, true, startGame(round), onVote);
    fireEvent.click(screen.getByRole("button", { name: "Votar" }));
    expect(onVote).toHaveBeenCalledOnce();
  });

  it("should highlight Votar and wait for the group when time runs out", () => {
    const onVote = vi.fn();
    renderDiscuss(1, false, startGame(round), onVote);
    fireEvent.click(screen.getByLabelText("Arrancar el tiempo"));
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(screen.getByText("¡Tiempo!")).toBeTruthy();
    const vote = screen.getByRole("button", { name: "Votar" });
    expect(vote.className).toContain("ring-coral");
    expect(onVote).not.toHaveBeenCalled();
  });
});
