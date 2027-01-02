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
import { Aki } from './aki.js';
import { Ashra } from './ashra.js';
import { Sistam } from './sistam.js';
import { Mokh } from './mokh.js';
import { Chanchina } from './chanchina.js';
import { Ini } from './ini.js';
import { Ghamza } from './ghamza.js';
import { Nokta } from './nokta.js';
import { Helwa } from './helwa.js';
import { Dhib } from './dhib.js';

// Every game the platform can play, in the order of the menu. A new game only has to be
// added here. What a game must offer is described at the top of mouja.js.
export const GAMES = Object.fromEntries([
  Mouja, Serr, Dhib, Fisa3, Mamnou3, Wraya, Mathal,
  Aki, Ashra, Sistam,
  Mokh, Chanchina,
  Ini, Ghamza, Nokta, Helwa,
  Jadda, Nas, Chkoun, Kethba,
].map((G) => [G.key, G]));
