# ImpostorGame

El juego del impostor para jugar en grupo pasando **un solo celular**. Minimal, en español.
Play it at https://lorengrz.github.io/ImpostorGame/

- **Inicio**: "Jugar" lleva a los ajustes y "Reglas" explica cómo se juega en cuatro pasos. Desde
  Ajustes y Reglas, la casita de arriba a la derecha vuelve al inicio.
- **Ajustes en una pantalla**: jugadores (3 a 20, con nombre opcional, reordenables arrastrando desde
  la manija o con las flechas), impostores (1 hasta menos de la mitad, o "Al azar" para que nadie sepa
  cuántos hay), temáticas (una fila que se despliega: "Todas" las prende o apaga y cada una se activa sola; 16, más de mil palabras cotidianas, incluidas una de IT para programadores y "Picante +18", que va de sexo sin vueltas y entra en "Todas"
  como cualquier otra), tipo de pista y minutos de debate.
  Todo queda guardado en el celu.
- **Pista del impostor**: sin pista, palabra relacionada, la temática, o una palabra parecida (el
  impostor recibe otra palabra y no sabe que es impostor).
- **Repartir**: "Pasale el celu a Ana" y la carta muestra la palabra solo mientras se la mantiene
  apretada. Al abrirla, el texto de arriba ya nombra al siguiente (o a quien empieza, con el último) y
  la carta cerrada pide tocar "Listo" antes de pasarlo. El botón para pasar se habilita después de verla. Las cartas que faltan se ven como un mazo
  que se achica: la usada sale volando y la siguiente sube.
- **Debate**: la app sortea quién empieza y lo dice en el último botón del reparto ("Listo, empieza Ana");
  el tiempo arranca solo en cada debate, con pausa y +30 s, vibración y sonido al final.
  Votan señalando a la vez y tocan "Votar".
- **Votar**: eligen al más votado y lo eliminan manteniendo apretado una vez. Si eso define
  la partida, va directo al final; si no, dice si era civil o impostor (y cuántos quedan) y sigue el debate. "Empate, nadie sale" vuelve a debatir y "Terminar y revelar" corta la partida y
  muestra el final. Ganan los
  civiles si atrapan a todos los impostores; ganan los impostores si quedan tantos como civiles.
- **Final**: quién ganó, impostor(es), la palabra y lo que vio el impostor. "Otra ronda" saca otra palabra:
  no se repite ninguna hasta agotar las temáticas elegidas.
- **Transiciones**: cada cambio de pantalla se desliza igual; avanzar entra desde la derecha y volver al
  inicio o a los ajustes, desde la izquierda. El inicio hace su entrada escalonada solo al abrir la app.
- **Instalable y offline**: botón en Ajustes (Android/Chrome abre el instalador; en iPhone muestra
  los pasos de Safari). Después de la primera visita anda sin internet.

## Stack

Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS v4, Vitest + Testing
Library, pnpm, GitHub Actions → GitHub Pages.

## Commands

```bash
pnpm install
pnpm dev        # http://localhost:3000/ImpostorGame
pnpm test       # Vitest 5 needs Node 22
pnpm lint && pnpm typecheck && pnpm build
```

## Architecture decisions

- Pure logic in `lib/` (round, game rules, deck, timer, players, storage, word bank) tested without
  React; UI in `components/`, one screen per game phase driven by a discriminated union in `App`.
- Voting and elimination happen in the app; the rules (who is out, who wins) live in `lib/game.ts`
  (ADR 0011).
- Picante is one more theme, inside "Todas" (ADR 0012, replaces the opt-in of 0010). Saves carry
  `version: 2`; older ones reset their themes to all once.
- Every change of view goes through one `setScreen` in `App` that wraps it in the View Transitions API,
  so all screens slide the same way; without the API the swap is instant.
- Client-only game: settings and used words live in localStorage, no backend (ADR 0003, 0006).
- Hand-written service worker instead of a PWA plugin (ADR 0009).
- Light git flow: PRs to `main`, every merge deploys (ADR 0008).

## Lessons learned

- A static export cannot list its hashed files ahead of time, so the page hands the service worker
  every file it already loaded: one visit is enough to play offline.
- Hold-to-reveal needs `touch-action: none`, pointer capture and no context menu, or mobile browsers
  start a text selection or a long-press menu.
- `document.startViewTransition` needs the DOM updated inside its callback: React's `flushSync` does it.
  An entrance animation on the new view plays inside the slide: home skips its
  entrance when you come back, and the Final screen delays its own until the slide ends.
- A CSS variable set on a `display: contents` wrapper still reaches its children, which lets one
  screen shift its animation delays without touching the layout.
- GitHub Pages can serve the previous build for a few minutes after a deploy (CDN cache); check the
  live files before calling a deploy done.

## Next steps

- Keep the screen awake during the debate (Wake Lock API).
- Custom word lists typed by the group.
