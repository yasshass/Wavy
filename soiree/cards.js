// The cards of the chef: a game, with a present or a risk stuck on it.
// A risk pays: whoever does at least as well as the average earns half as much again.
import { GAMES } from '../games/index.js';

/** Those that fit any game. The others belong to the games that say so in `twists`. */
const ANYWHERE = ['da3wa', 'marqa', 'ma3en'];
const RISKS = ['kar', 'kelma', 'cap', 'ma3en'];
/** What a card is worth when it says so itself, because its player will choose only once. */
export const VALUES = [100, 50, 20];

export const isRisk = (card) => RISKS.includes(card);

const twists = (game) => [...(GAMES[game].twists ?? []), ...ANYWHERE];

/** Three cards: different games if possible, those served the least first.
 *  At least one present and one risk. Values on the cards when `printed`. */
export function deal(table, games, { twisted, printed, served }) {
  const order = table.shuffle([...games]).sort((a, b) => (served[a] ?? 0) - (served[b] ?? 0));
  const many = twisted || printed ? 3 : Math.min(3, order.length);
  const values = table.shuffle([...VALUES]);
  const kinds = table.shuffle([true, false, table.rng() < 0.5]);
  const out = [];
  for (let i = 0; i < many; i++) {
    const game = order[i % order.length];
    const fits = twisted ? table.shuffle(twists(game).filter((c) => isRisk(c) === kinds[i])) : [];
    const card = fits.find((c) => !out.some((o) => o.card === c)) ?? fits[0] ?? null;
    out.push({ game, card, value: printed ? values[i] : null });
  }
  return out;
}
