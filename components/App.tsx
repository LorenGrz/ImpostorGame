import { useEffect, useState } from "react";
import { draw } from "@/lib/deck";
import { registerServiceWorker } from "@/lib/install";
import { resolveNames } from "@/lib/players";
import { createRound, type Round } from "@/lib/round";
import { buzz, play } from "@/lib/sound";
import { load, save, type Saved, type Settings } from "@/lib/storage";
import { themes } from "@/lib/words";
import { Discuss } from "./Discuss";
import { Pass } from "./Pass";
import { Reveal } from "./Reveal";
import { Setup } from "./Setup";

type Screen =
  | { name: "setup" }
  | { name: "pass"; round: Round; index: number; seen: boolean }
  | { name: "discuss"; round: Round }
  | { name: "reveal"; round: Round };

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
          key={index}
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
                : { name: "discuss", round },
            )
          }
          onExit={toSetup}
        />
      );
    }
    case "discuss":
      return (
        <Discuss
          round={screen.round}
          minutes={settings.minutes}
          feedback={settings.sound}
          onReveal={() => setScreen({ name: "reveal", round: screen.round })}
          onExit={toSetup}
        />
      );
    case "reveal":
      return (
        <Reveal
          round={screen.round}
          onAgain={startRound}
          onSettings={toSetup}
        />
      );
  }
}
