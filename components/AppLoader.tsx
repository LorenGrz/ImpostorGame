"use client";

import dynamic from "next/dynamic";

// Client-only: the app reads localStorage and draws random words on its first render.
export const AppLoader = dynamic(() => import("./App").then((m) => m.App), {
  ssr: false,
});
