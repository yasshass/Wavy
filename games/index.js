import { Mouja } from './mouja.js';
import { Fisa3 } from './fisa3.js';
import { Mamnou3 } from './mamnou3.js';
import { Wraya } from './wraya.js';
import { Mathal } from './mathal.js';
import { Serr } from './serr.js';
import { Jadda } from './jadda.js';
import { Nas } from './nas.js';
import { Chkoun } from './chkoun.js';
import { Kethba } from './kethba.js';

// Every game the platform can play, in the order of the menu. A new game only has to be
// added here. What a game must offer is described at the top of mouja.js.
export const GAMES = Object.fromEntries([
  Mouja, Serr, Fisa3, Mamnou3, Wraya, Mathal,
  Jadda, Nas, Chkoun, Kethba,
].map((G) => [G.key, G]));
