import { useEffect, useState } from "react";
import { draw } from "@/lib/deck";
import {
  eliminate,
  pickStarter,
  startGame,
  winner,
  type Elimination,
  type Game,
  type Winner,
} from "@/lib/game";
import { registerServiceWorker } from "@/lib/install";
import { resolveNames } from "@/lib/players";
import { createRound, type Round } from "@/lib/round";
import { buzz, play } from "@/lib/sound";
import { load, save, type Saved, type Settings } from "@/lib/storage";
import { themes } from "@/lib/words";
import { Discuss } from "./Discuss";
import { Out } from "./Out";
import { Pass } from "./Pass";
import { Reveal } from "./Reveal";
import { Setup } from "./Setup";
import { Vote } from "./Vote";

type Screen =
  | { name: "setup" }
  | { name: "pass"; round: Round; index: number; seen: boolean }
  /** `turn` counts debates, so each one remounts with a fresh timer. */
  | { name: "discuss"; game: Game; starter: number; turn: number }
  | { name: "vote"; game: Game; turn: number }
  | ({ name: "out"; seat: number; turn: number } & Elimination)
  | { name: "end"; game: Game; winner: Winner | null };

const themeIds = themes.map((t) => t.id);
const defaultIds = themes.filter((t) => !t.adult).map((t) => t.id);

export function App() {
  const [saved, setSaved] = useState<Saved>(() => load(themeIds, defaultIds));
  const [screen, setScreen] = useState<Screen>({ name: "setup" });
  const { settings } = saved;

  useEffect(() => {
    if (process.env.NODE_ENV === "production") registerServiceWorker();
  }, []);

  const keep = (next: Saved) => {
    setSaved(next);
    save(next);
  };

  const changeSettings = (s: Settings) => keep({ ...saved, settings: s });

  const startRound = () => {
    const chosen = themes.filter((t) => settings.themes.includes(t.id));
    if (chosen.length === 0) return;
    const d = draw(chosen, saved.used, Math.random);
    const round = createRound(
      { ...settings, players: resolveNames(settings.players) },
      d.entry,
      d.theme,
      Math.random,
    );
    keep({ ...saved, used: d.used });
    setScreen({ name: "pass", round, index: 0, seen: false });
    window.scrollTo(0, 0);
  };

  const toSetup = () => setScreen({ name: "setup" });
  const debate = (game: Game, turn: number) =>
    setScreen({
      name: "discuss",
      game,
      starter: pickStarter(game, Math.random),
      turn,
    });

  switch (screen.name) {
    case "setup":
      return (
        <Setup
          settings={settings}
          themes={themes}
          onChange={changeSettings}
          onPlay={startRound}
        />
      );
    case "pass": {
      const { round, index } = screen;
      return (
        <Pass
          round={round}
          index={index}
          seen={screen.seen}
          onOpen={() => {
            if (settings.sound) {
              play("open");
              buzz(15);
            }
            if (!screen.seen) setScreen({ ...screen, seen: true });
          }}
          onNext={() =>
            setScreen(
              index + 1 < round.players.length
                ? { name: "pass", round, index: index + 1, seen: false }
                : {
                    name: "discuss",
                    game: startGame(round),
                    starter: round.starter,
                    turn: 0,
                  },
            )
          }
          onExit={toSetup}
        />
      );
    }
    case "discuss":
      return (
        <Discuss
          key={screen.turn}
          game={screen.game}
          starter={screen.starter}
          minutes={settings.minutes}
          feedback={settings.sound}
          onVote={() =>
            setScreen({ name: "vote", game: screen.game, turn: screen.turn })
          }
          onExit={toSetup}
        />
      );
    case "vote": {
      const { game, turn } = screen;
      return (
        <Vote
          game={game}
          onEliminate={(seat) =>
            setScreen({ name: "out", seat, turn, ...eliminate(game, seat) })
          }
          onTie={() => debate(game, turn + 1)}
          onEnd={() => setScreen({ name: "end", game, winner: null })}
          onExit={toSetup}
        />
      );
    }
    case "out": {
      const { game, turn } = screen;
      const won = winner(game);
      return (
        <Out
          name={game.round.players[screen.seat] ?? ""}
          wasImpostor={screen.wasImpostor}
          impostorsLeft={screen.impostorsLeft}
          over={won !== null}
          onContinue={() => debate(game, turn + 1)}
          onEnd={() => setScreen({ name: "end", game, winner: won })}
        />
      );
    }
    case "end":
      return (
        <Reveal
          round={screen.game.round}
          winner={screen.winner}
          onAgain={startRound}
          onSettings={toSetup}
        />
      );
  }
}
