// Comparing words the way a player would. Used by the phones and by the server.

/** The bare letters of a word: no accents or vowel marks, one spelling for ا ه ي, no article. */
export const plain = (text) => String(text ?? '')
  .normalize('NFKD')
  .toLowerCase()
  .replace(/[\p{M}\u0640]/gu, '')
  .replace(/[^\p{L}\p{N}]/gu, '')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه')
  .replace(/^ال(?=.{2})/, '');

/** Is this word nearly the other one: the same, or with a letter more at one end (two if it is long)? */
export function near(a, b) {
  const [short, long] = [plain(a), plain(b)].sort((x, y) => x.length - y.length);
  if (short === long) return true;
  const more = long.length - short.length;
  return short.length > 2 && more <= (short.length > 3 ? 2 : 1) && (long.startsWith(short) || long.endsWith(short));
}
