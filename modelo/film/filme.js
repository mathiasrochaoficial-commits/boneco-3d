// O filme: uma lista de cenas. Cada uma começa em "em" e vai até a próxima começar.
import * as B from '../engine/index.js';
import { cue, inicio } from '../engine/index.js';
import { HEROI } from './elenco.js';

const abertura = (s) => {
  s.clima('dia'); s.poe(B.rua({ comp: 90 }), B.em(B.arvore(), 5.6, .16, -3));
  const h = s.boneco(HEROI);
  return (t) => {
    h.atua(t, [[0, 'curioso', 'solto'], [s.dur * .45, 'feliz', 'acena']], { fala: true });
    s.camera(t, [[0, [1.2, 1.5, 5.4], [0, 1.1, 0], 42], [s.dur, [.4, 1.4, 3.4], [0, 1.15, 0], 42]]);
  };
};

export default [
  { nome: 'abertura', em: 0, monta: abertura },
];

export const sons = () => [
  { som: 'f_cidade', em: 0, ate: B.timeline.end, db: -34 },
];
