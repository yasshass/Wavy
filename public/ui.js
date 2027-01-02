// Small helpers to build a page: shared by every screen of the phones.
import { getLang } from './i18n.js';

/** h('div.card', { onclick }, 'text', child…) — text is always inserted as text. */
export function h(spec, ...rest) {
  const [tag, ...classes] = spec.split('.');
  const el = document.createElement(tag || 'div');
  if (classes.length) el.className = classes.join(' ');
  const first = rest[0];
  const hasProps = first && typeof first === 'object' && !(first instanceof Node) && !Array.isArray(first);
  if (hasProps) {
    for (const [k, v] of Object.entries(rest.shift())) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k in el && k !== 'list' && typeof v !== 'string') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  el.append(...rest.flat(3).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

/** Words the player typed. The fonts lack a few letters such as ڨ, and mixing fonts
 *  breaks the joins between letters, so those words use the phone's own font. */
const RARE = /[\u0671-\u067d\u067f-\u0685\u0687-\u06a3\u06a5-\u06d3]/;
export function said(spec, text) {
  // A sentence that starts with a name is written in the direction of the sentence, not of the name.
  const around = String(text).replace(/\u2068[^\u2069]*\u2069/g, '');
  const dir = around === String(text) || !/[A-Za-z\u0590-\u06ff]/.test(around) ? 'auto' : /^[^A-Za-z]*[\u0590-\u06ff]/.test(around) ? 'rtl' : 'ltr';
  return h(`${spec}${RARE.test(text) ? '.native' : ''}`, { dir }, text);
}

/** A drawing from art.js: never anything a player typed. */
export function art(markup) {
  const box = document.createElement('div');
  box.innerHTML = markup;
  return box.firstChild;
}
export const headOf = (p, cls = '') => art(window.ART.head(p.head, cls));
export const hostArt = (cls = '') => art(window.ART.host(cls));

/** Something that shows itself only while a finger stays on it: a neighbour never gets the time to read it. */
export function held(spec, label, cover, inside, onseen) {
  const el = h(spec, { type: 'button', 'aria-label': label }, cover);
  const show = (on) => (e) => {
    if (on) { e.preventDefault(); onseen?.(); }
    el.classList.toggle('open', on);
    el.replaceChildren(on ? inside : cover);
  };
  el.addEventListener('pointerdown', show(true));
  for (const x of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) el.addEventListener(x, show(false));
  el.addEventListener('contextmenu', (e) => e.preventDefault()); // a long press opens no menu
  el.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') show(true)(e); });
  el.addEventListener('keyup', show(false));
  return el;
}

export const plus = (n) => h('bdi.num', { dir: 'ltr' }, n > 0 ? `+${n}` : String(n));

/** A text that exists in both scripts, as { ar, lt }. */
export const word = (w) => w[getLang()];

/** A place whose content follows the news, and only changes when it has to. */
export function lively(spec, what, draw) {
  const el = h(spec);
  let last;
  const update = () => {
    const now = JSON.stringify([what(), getLang()]);
    if (now === last) return;
    last = now;
    el.replaceChildren(...[draw()].flat().filter(Boolean));
    el.hidden = !el.childNodes.length;
  };
  update();
  return { el, update };
}
