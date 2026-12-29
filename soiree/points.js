// From the points of one game to the points of the evening.

/** In team games: what the best of a team can add to the result of the team. */
const BONUS = 0.2;
export const BOOST = 1.5; // when a risky card pays off, and for the last dish of the evening
const EXTRA = 0.2; // of the value, won or lost with some cards

/** The best takes the whole value. The others lose as much as they are behind, times the gap
 *  of the game: without it, games that keep people close would hardly count. */
export function share(raw, stars, value, gap) {
  const ids = Object.keys(raw);
  const low = Math.min(0, ...Object.values(raw));
  const best = Math.max(...Object.values(raw)) - low;
  const top = Math.max(0, ...ids.map((id) => stars[id] ?? 0));
  return Object.fromEntries(ids.map((id) => {
    const kept = best ? Math.max(0, 1 - gap * (best - (raw[id] - low)) / best) : 0;
    const bonus = top ? BONUS * (stars[id] ?? 0) / top : 0;
    return [id, value * (kept + bonus)];
  }));
}

export const average = (points) => {
  const all = Object.values(points);
  return all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0;
};

/** What the chef's card and the higher stakes make of the chef's points. */
export function chefShare(base, mean, value, { stakes = false, card = null, risky = false } = {}) {
  let p = stakes ? mean + 2 * (base - mean) : base;
  if (card === 'da3wa') p = Math.max(p, mean);
  if (card === 'marqa') p += EXTRA * value;
  if (risky && base >= mean) p *= BOOST;
  else if (card === 'ma3en') p -= EXTRA * value;
  return Math.min(2 * value, Math.max(0, p));
}

/** What a card adds or takes away, in points, to say it on the card. */
export const extra = (value) => Math.round(EXTRA * value);
