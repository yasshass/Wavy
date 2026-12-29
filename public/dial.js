// The dial is a Sidi Bou Said door: black and white arch, blue leaves, black studs.
// Behind it, the coloured zone. Positions go from 0 (left) to 100 (right).
const NS = 'http://www.w3.org/2000/svg';
const CX = 200, CY = 200, R = 166, RIM = 192;
let serial = 0;

export function svg(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
}

/** One of the heads of art.js, drawn around a point of the dial. */
function headAt(n, x, y, size) {
  const g = svg('g');
  g.innerHTML = window.ART.head(n);
  const el = g.firstChild;
  for (const [k, v] of Object.entries({ x: x - size / 2, y: y - size / 2, width: size, height: size })) el.setAttribute(k, v.toFixed(1));
  return g;
}

/** Point at radius r for a position between 0 and 100. */
function at(value, r) {
  const a = Math.PI * (1 - value / 100);
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
}
const f = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`;

function wedge(from, to, r0, r1) {
  return `M${f(at(from, r0))}L${f(at(from, r1))}A${r1} ${r1} 0 0 1 ${f(at(to, r1))}`
    + `L${f(at(to, r0))}${r0 ? `A${r0} ${r0} 0 0 0 ${f(at(from, r0))}` : ''}Z`;
}

function leaf(side) {
  const x = (n) => CX + side * n;
  const g = svg('g', { class: `leaf ${side < 0 ? 'left' : 'right'}` });
  g.append(svg('path', {
    class: 'wood',
    d: `M${CX} ${CY}H${x(R + 1)}A${R + 1} ${R + 1} 0 0 ${side < 0 ? 1 : 0} ${CX} ${CY - R - 1}Z`,
  }));
  const studs = svg('g', { class: 'studs' });
  const dot = (px, py, r) => studs.append(svg('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r }));
  // Two rows of nails following the arch, then one along each straight edge.
  for (const [r, n] of [[154, 17], [143, 16]]) {
    for (let i = 0; i <= n; i++) {
      const a = ((i + 0.35) / (n + 0.7)) * (Math.PI / 2);
      dot(x(r * Math.cos(a)), CY - r * Math.sin(a), 2.7);
    }
  }
  for (let i = 1; i <= 11; i++) dot(x(8), CY - 24 - i * 9.8, 2.4);
  for (let i = 1; i <= 11; i++) dot(x(24 + i * 9.8), CY - 8, 2.4);
  // A nailed eight-pointed star with a crescent of dots around it.
  const sx = x(72), sy = CY - 72;
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 8;
    const r = i % 2 ? 19 : 30;
    dot(sx + r * Math.cos(a), sy - r * Math.sin(a), 2.7);
  }
  dot(sx, sy, 6);
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI / 4 + ((i - 4) / 8) * 2.1;
    dot(sx + side * 43 * Math.cos(a), sy - 43 * Math.sin(a), 2.3);
  }
  g.append(studs);
  return g;
}

/**
 * @param {object} o
 * @param {number|null} [o.zone]   centre of the zone, when this phone may see it
 * @param {boolean} [o.open]       start with the door open
 * @param {number|null} [o.value]  cursor position; null draws no cursor
 * @param {number} [o.head]        head held by the cursor: the player's own
 * @param {string} [o.label]       accessible name; makes the cursor draggable
 * @param {string[]} [o.ends]      the two ends of the scale, read out with the value
 * @param {(v:number)=>void} [o.onChange] called when the finger lifts
 */
export function createDial({ zone = null, open = false, value = null, head = 0, label, ends, onChange } = {}) {
  const id = `d${++serial}`;
  const el = svg('svg', { viewBox: '0 0 400 214', class: `dial${open ? ' open' : ''}` });

  // Arch of alternating stones.
  const arch = svg('g', { class: 'arch' });
  const stones = 21;
  for (let i = 0; i < stones; i++) {
    arch.append(svg('path', {
      class: i % 2 ? 'stone pale' : 'stone',
      d: wedge((i * 100) / stones, ((i + 1) * 100) / stones, R, RIM),
    }));
  }
  arch.append(svg('path', { class: 'outline', d: `M${CX - RIM} ${CY}A${RIM} ${RIM} 0 0 1 ${CX + RIM} ${CY}` }));

  const clip = svg('clipPath', { id }, svg('path', { d: `M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}Z` }));
  const inside = svg('g', { 'clip-path': `url(#${id})` });
  inside.append(svg('rect', { class: 'sky', x: 0, y: 0, width: 400, height: CY }));
  const zoneLayer = svg('g');
  const pinLayer = svg('g');
  inside.append(zoneLayer);

  const setZone = (centre) => {
    zoneLayer.replaceChildren();
    if (centre === null) return;
    for (const [from, to, pts] of [[-12.5, -7.5, 2], [-7.5, -2.5, 3], [-2.5, 2.5, 4], [2.5, 7.5, 3], [7.5, 12.5, 2]]) {
      const a = Math.max(0, centre + from), b = Math.min(100, centre + to);
      if (b <= a) continue;
      zoneLayer.append(svg('path', { class: `z${pts}`, d: wedge(a, b, 0, R) }));
      if (b - a < 3) continue;
      const [tx, ty] = at((a + b) / 2, 148);
      const num = svg('text', { class: 'pts', x: tx.toFixed(1), y: ty.toFixed(1), transform: `rotate(${((a + b) / 2) * 1.8 - 90} ${tx.toFixed(1)} ${ty.toFixed(1)})` });
      num.textContent = pts;
      zoneLayer.append(num);
    }
  };
  setZone(zone);
  inside.append(leaf(-1), leaf(1));

  const step = svg('path', { class: 'step', d: `M0 ${CY}H400V214H0Z` });
  const HELD = 66; // how high the head sits on the needle
  const needle = svg('g', { class: 'needle' }, svg('path', { d: `M${CX - 4} ${CY}L${CX - 3} 38H${CX + 3}L${CX + 4} ${CY}Z` }));
  if (value !== null) {
    needle.append(svg('g', { class: 'grip' }, svg('circle', { cx: CX, cy: HELD, r: 31 }), headAt(head, CX, HELD, 50)));
  }
  const hub = svg('path', { class: 'hub', d: `M${CX - 17} ${CY}A17 17 0 0 1 ${CX + 17} ${CY}Z` });

  let current = value;
  const draw = () => {
    needle.style.display = current === null ? 'none' : '';
    if (current === null) return;
    const turn = current * 1.8 - 90;
    needle.setAttribute('transform', `rotate(${turn} ${CX} ${CY})`);
    needle.lastChild.setAttribute('transform', `rotate(${-turn} ${CX} ${HELD})`); // the head stays upright
    if (label) {
      el.setAttribute('aria-valuenow', Math.round(current));
      if (ends) el.setAttribute('aria-valuetext', `${ends[0]} ${Math.round(100 - current)}, ${ends[1]} ${Math.round(current)}`);
    }
  };

  el.append(svg('defs', {}, clip), arch, inside, step, needle, pinLayer, hub);

  if (label) {
    for (const [k, v] of Object.entries({
      role: 'slider', tabindex: 0, 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100,
    })) el.setAttribute(k, v);
    el.classList.add('live');
    const follow = (ev) => {
      const box = el.getBoundingClientRect();
      const x = ((ev.clientX - box.left) / box.width) * 400 - CX;
      const y = CY - ((ev.clientY - box.top) / box.height) * 214;
      // Below the doorstep, stick to the nearest end.
      const a = y <= 0 ? (x < 0 ? Math.PI : 0) : Math.atan2(y, x);
      current = Math.min(100, Math.max(0, 100 * (1 - a / Math.PI)));
      draw();
    };
    let dragging = null;
    el.addEventListener('pointerdown', (ev) => {
      if (dragging !== null) return;
      dragging = ev.pointerId;
      el.setPointerCapture(ev.pointerId);
      el.classList.add('held');
      follow(ev);
    });
    el.addEventListener('pointermove', (ev) => { if (ev.pointerId === dragging) follow(ev); });
    const release = (ev) => {
      if (ev.pointerId !== dragging) return;
      dragging = null;
      el.classList.remove('held');
      onChange?.(current);
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('keydown', (ev) => {
      const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[ev.key];
      if (ev.key === 'Home') current = 0;
      else if (ev.key === 'End') current = 100;
      else if (by) current = Math.min(100, Math.max(0, current + by));
      else return;
      ev.preventDefault();
      draw();
      onChange?.(current);
    });
  } else {
    el.setAttribute('aria-hidden', 'true');
  }
  draw();

  return {
    el,
    open: () => el.classList.add('open'),
    /** Everyone's cursors: [{ value, head }] */
    setPins(pins) {
      const lines = svg('g'), heads = svg('g'); // heads stay above every line
      const size = pins.length > 6 ? 40 : 48;
      const placed = [];
      for (const p of [...pins].sort((a, b) => a.value - b.value)) {
        // Each head sits somewhere on its own line, as far as possible from the others.
        let best = -1, spot;
        for (let r = 142; r >= 46; r -= 6) {
          const [x, y] = at(p.value, r);
          const here = [x, Math.min(y, CY - size / 2)];
          // Far enough is enough: then the place closest to the arch wins.
          const free = Math.min(size * 1.05, ...placed.map((q) => Math.max(Math.abs(here[0] - q[0]), Math.abs(here[1] - q[1]) * 0.9)));
          if (free > best + 0.01) { best = free; spot = here; }
        }
        placed.push(spot);
        const d = `M${f(at(p.value, 13))}L${f(at(p.value, 162))}`;
        lines.append(svg('path', { class: 'pin-edge', d }), svg('path', { class: 'pin-line', d }));
        heads.append(headAt(p.head, ...spot, size));
      }
      pinLayer.replaceChildren(lines, heads);
    },
  };
}
