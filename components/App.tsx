import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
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
import { Home } from "./Home";
import { Out } from "./Out";
import { Pass } from "./Pass";
import { Reveal } from "./Reveal";
import { Rules } from "./Rules";
import { Setup } from "./Setup";
import { Vote } from "./Vote";

type Screen =
  /** `intro` only when the app opens: coming back, home slides in like any view. */
  | { name: "home"; intro?: boolean }
  | { name: "rules" }
  | { name: "setup" }
  | { name: "pass"; round: Round; index: number; seen: boolean }
  /** Each debate mounts after Vote/Out, so its timer always starts from zero. */
  | { name: "discuss"; game: Game; starter: number }
  | { name: "vote"; game: Game }
  | ({ name: "out"; seat: number } & Elimination)
  | { name: "end"; game: Game; winner: Winner | null };

const themeIds = themes.map((t) => t.id);

export function App() {
  const [saved, setSaved] = useState<Saved>(() => load(themeIds));
  const [screen, show] = useState<Screen>({ name: "home", intro: true });
  const { settings } = saved;

  useEffect(() => {
    if (process.env.NODE_ENV === "production") registerServiceWorker();
  }, []);

  /** Another view slides in (forward, or back to home and setup); the same view updates in place. */
  const setScreen = (next: Screen) => {
    if (next.name === screen.name) return show(next);
    const change = () => {
      flushSync(() => show(next));
      window.scrollTo(0, 0);
    };
    if (!("startViewTransition" in document)) return change();
    const back =
      next.name === "home" || (next.name === "setup" && screen.name !== "home");
    document.documentElement.dataset.nav = back ? "back" : "forward";
    document.startViewTransition(change);
  };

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
  };

  const toSetup = () => setScreen({ name: "setup" });
  const debate = (game: Game) =>
    setScreen({
      name: "discuss",
      game,
      starter: pickStarter(game, Math.random),
    });

  switch (screen.name) {
    case "home":
      return (
        <Home
          intro={screen.intro ?? false}
          onPlay={() => setScreen({ name: "setup" })}
          onRules={() => setScreen({ name: "rules" })}
        />
      );
    case "rules":
      return <Rules onBack={() => setScreen({ name: "home" })} />;
    case "setup":
      return (
        <Setup
          settings={settings}
          themes={themes}
          onChange={changeSettings}
          onPlay={startRound}
          onBack={() => setScreen({ name: "home" })}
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
          game={screen.game}
          starter={screen.starter}
          minutes={settings.minutes}
          feedback={settings.sound}
          onVote={() => setScreen({ name: "vote", game: screen.game })}
          onExit={toSetup}
        />
      );
    case "vote": {
      const { game } = screen;
      return (
        <Vote
          game={game}
          onEliminate={(seat) => {
            const result = eliminate(game, seat);
            const won = winner(result.game);
            // A vote that decides the game skips the verdict and goes to the end.
            setScreen(
              won
                ? { name: "end", game: result.game, winner: won }
                : { name: "out", seat, ...result },
            );
          }}
          onTie={() => debate(game)}
          onEnd={() => setScreen({ name: "end", game, winner: null })}
          onExit={toSetup}
        />
      );
    }
    case "out":
      return (
        <Out
          name={screen.game.round.players[screen.seat] ?? ""}
          wasImpostor={screen.wasImpostor}
          impostorsLeft={screen.impostorsLeft}
          onContinue={() => debate(screen.game)}
        />
      );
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
