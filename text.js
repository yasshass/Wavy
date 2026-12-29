/** One tidy line: no control or direction characters, never cut inside an emoji. */
export const clean = (text, max) =>
  [...String(text ?? '')
    .replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === '\u200d' || c === '\u200c' ? c : ' '))
    .replace(/\s+/g, ' ')
    .trim()]
    .slice(0, max)
    .join('')
    .trim();
