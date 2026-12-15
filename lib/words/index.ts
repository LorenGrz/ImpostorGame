import { animales } from "./animales";
import { argentina } from "./argentina";
import { casa } from "./casa";
import { comida } from "./comida";
import { cuerpo } from "./cuerpo";
import { deportes } from "./deportes";
import { famosos } from "./famosos";
import { it } from "./it";
import { lugares } from "./lugares";
import { musica } from "./musica";
import { paises } from "./paises";
import { peliculas } from "./peliculas";
import { picante } from "./picante";
import { profesiones } from "./profesiones";
import { ropa } from "./ropa";
import { transporte } from "./transporte";
import type { Theme } from "./types";

export type { Entry, Theme } from "./types";

export const themes: readonly Theme[] = [
  comida,
  animales,
  lugares,
  casa,
  profesiones,
  deportes,
  peliculas,
  famosos,
  paises,
  transporte,
  ropa,
  musica,
  cuerpo,
  argentina,
  it,
  picante,
];
