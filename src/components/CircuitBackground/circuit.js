// The circuit backdrop: a honeycomb of thin grey lines with a dot at every
// corner, bright toward the left and right of the screen and fading out in
// the middle where the text sits. A few corners glow orange and pulse slowly,
// and sparks of "electricity" run along the lines, turning at each corner
// and flashing it as they pass. No React here; index.jsx owns the canvas
// and calls these.

const BACKGROUND = '#000000';
const LINE = [200, 200, 200]; // light grey lines and dots
const GLOW = [245, 158, 11]; // orange glows and sparks: the site's --color-secondary, #f59e0b
const CORE = [255, 214, 150]; // pale orange centers of glows and spark trails

const TRAIL_S = 2.92; // how long a spark's trail lingers, in seconds
const FLASH_S = 0.7; // how long a corner flashes after a spark passes it
const SPEED = [170, 320]; // spark speed range, px per second
const HOPS = [5, 16]; // corners a spark passes before it fades out
const RESPAWN_S = [0.2, 1.0]; // pause before a spent spark starts again

const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const between = ([lo, hi]) => lo + Math.random() * (hi - lo);
const smoothstep = (lo, hi, x) => {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

// How bright the network is at (x, y), 0..1: faint in the middle third of
// the screen, full at the sides, with soft patches so it isn't uniform.
function intensityAt(x, y, width) {
  const side = Math.abs(x - width / 2) / (width / 2);
  const patches = 0.6 + 0.4 * Math.sin(x * 0.006 + 1.3) * Math.sin(y * 0.008 + 0.7);
  return Math.max(0.05, smoothstep(0.18, 0.95, side) * patches);
}

// The honeycomb's corners (vertices) and lines (edges) covering the screen,
// pointy-top hexagons of the given radius. Each vertex: { x, y, level, next }
// where level is its brightness and next lists the indices it connects to.
export function buildNetwork(width, height, radius) {
  const hexWidth = Math.sqrt(3) * radius;
  const rowHeight = 1.5 * radius;
  const vertices = [];
  const byKey = new Map();
  const edges = [];
  const edgeKeys = new Set();

  const vertexAt = (x, y) => {
    const key = `${Math.round(x)},${Math.round(y)}`;
    let i = byKey.get(key);
    if (i === undefined) {
      i = vertices.length;
      byKey.set(key, i);
      vertices.push({ x, y, level: intensityAt(x, y, width), next: [] });
    }
    return i;
  };

  for (let row = -1; row * rowHeight < height + radius * 2; row++) {
    const offset = row % 2 ? hexWidth / 2 : 0;
    for (let col = -1; col * hexWidth < width + hexWidth; col++) {
      const cx = col * hexWidth + offset;
      const cy = row * rowHeight;
      const corners = [];
      for (let k = 0; k < 6; k++) {
        const angle = (Math.PI / 3) * k - Math.PI / 2;
        corners.push(vertexAt(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)));
      }
      for (let k = 0; k < 6; k++) {
        const a = corners[k];
        const b = corners[(k + 1) % 6];
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (edgeKeys.has(key)) continue;
        edgeKeys.add(key);
        edges.push([a, b]);
        vertices[a].next.push(b);
        vertices[b].next.push(a);
      }
    }
  }

  // A handful of bright corners that glow and pulse, picked from the
  // brighter parts of the network.
  const bright = vertices.map((_, i) => i).filter((i) => vertices[i].level > 0.55);
  const glowCount = Math.min(bright.length, Math.max(4, Math.round(width / 180)));
  const glows = [];
  while (glows.length < glowCount) {
    const i = bright[Math.floor(Math.random() * bright.length)];
    if (!glows.some((g) => g.vertex === i)) {
      glows.push({ vertex: i, phase: Math.random() * Math.PI * 2, speed: between([0.6, 1.4]) });
    }
  }

  return { vertices, edges, glows };
}

// The lines and dots, which never change: drawn once per resize onto their
// own canvas and copied in each frame.
export function drawStatic(ctx, network, width, height) {
  const { vertices, edges } = network;
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, width, height);

  ctx.lineWidth = 1.2;
  for (const [a, b] of edges) {
    const va = vertices[a];
    const vb = vertices[b];
    const level = (va.level + vb.level) / 2;
    ctx.strokeStyle = rgba(LINE, 0.06 + 0.5 * level);
    ctx.beginPath();
    ctx.moveTo(va.x, va.y);
    ctx.lineTo(vb.x, vb.y);
    ctx.stroke();
  }

  for (const v of vertices) {
    ctx.fillStyle = rgba(LINE, 0.1 + 0.75 * v.level);
    ctx.beginPath();
    ctx.arc(v.x, v.y, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A soft round glow: bright center fading to nothing at the radius.
function glowAt(ctx, x, y, radius, color, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, rgba(color, alpha));
  gradient.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// The pulsing corners: a halo, a hot dot, and the lines leaving them lit
// cyan, fading along their length.
export function drawGlows(ctx, network, time) {
  const { vertices, glows } = network;
  for (const g of glows) {
    const v = vertices[g.vertex];
    const pulse = 0.55 + 0.45 * Math.sin(time * g.speed + g.phase);
    for (const n of v.next) {
      const w = vertices[n];
      const gradient = ctx.createLinearGradient(v.x, v.y, w.x, w.y);
      gradient.addColorStop(0, rgba(GLOW, 0.85 * pulse));
      gradient.addColorStop(1, rgba(GLOW, 0));
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(v.x, v.y);
      ctx.lineTo(w.x, w.y);
      ctx.stroke();
    }
    glowAt(ctx, v.x, v.y, 46, GLOW, 0.3 * pulse);
    glowAt(ctx, v.x, v.y, 7, CORE, 0.9 * pulse);
  }
}

// --- Sparks ---

// A corner to start from, more likely where the network is bright.
function randomStart(vertices) {
  for (;;) {
    const i = Math.floor(Math.random() * vertices.length);
    if (Math.random() < vertices[i].level) return i;
  }
}

function newSpark(vertices, time) {
  const from = randomStart(vertices);
  const next = vertices[from].next;
  return {
    from,
    to: next[Math.floor(Math.random() * next.length)],
    traveled: 0,
    speed: between(SPEED),
    hopsLeft: Math.round(between(HOPS)),
    trail: [],
    waitUntil: time + between(RESPAWN_S),
  };
}

export function createSparks(network, width, time) {
  const count = Math.max(3, Math.min(8, Math.round(width / 220)));
  return { list: Array.from({ length: count }, () => newSpark(network.vertices, time)), flashes: [] };
}

// Moves every spark along its line by dt seconds, turning at corners.
export function stepSparks(sparks, network, time, dt) {
  const { vertices } = network;
  sparks.list = sparks.list.map((s) => {
    if (time < s.waitUntil) return s;
    let { from, to, traveled, hopsLeft } = s;
    let move = s.speed * dt;
    for (;;) {
      const a = vertices[from];
      const b = vertices[to];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      if (traveled + move < length) {
        traveled += move;
        break;
      }
      // Reached the corner: flash it and pick a new line, never straight back.
      move -= length - traveled;
      traveled = 0;
      sparks.flashes.push({ x: b.x, y: b.y, start: time, level: b.level });
      hopsLeft -= 1;
      if (hopsLeft <= 0 || b.level < 0.08) {
        // Spent, or wandered into the faint middle: start again elsewhere.
        return newSpark(vertices, time);
      }
      const choices = b.next.filter((n) => n !== from);
      from = to;
      to = choices[Math.floor(Math.random() * choices.length)];
    }
    const a = vertices[from];
    const b = vertices[to];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const t = traveled / length;
    const head = {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      level: a.level + (b.level - a.level) * t,
      time,
    };
    const trail = [...s.trail.filter((p) => time - p.time < TRAIL_S), head];
    return { ...s, from, to, traveled, hopsLeft, trail };
  });
  sparks.flashes = sparks.flashes.filter((f) => time - f.start < FLASH_S);
}

// Each spark as a fading streak with a bright head, plus the corner flashes.
// Drawn additively so overlapping light adds up. Dimmer and thinner in the
// faint middle, matching the grid, so it doesn't distract from the text.
export function drawSparks(ctx, sparks, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';

  for (const f of sparks.flashes) {
    const fade = 1 - (time - f.start) / FLASH_S;
    glowAt(ctx, f.x, f.y, 10 + 20 * f.level, GLOW, 0.4 * fade * f.level);
  }

  for (const s of sparks.list) {
    const { trail } = s;
    if (trail.length < 2) continue;
    for (let i = 1; i < trail.length; i++) {
      const p = trail[i - 1];
      const q = trail[i];
      const fade = Math.max(0, 1 - (time - q.time) / TRAIL_S);
      // Fades and thins with the network, so toward the middle the streak
      // dims and narrows just as the grid lines do.
      const strength = fade * q.level;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.strokeStyle = rgba(GLOW, 0.22 * strength);
      ctx.lineWidth = 1.5 + 5.5 * q.level;
      ctx.stroke();
      ctx.strokeStyle = rgba(CORE, 0.9 * strength);
      ctx.lineWidth = 0.5 + 1.3 * q.level;
      ctx.stroke();
    }
    const head = trail[trail.length - 1];
    const level = head.level;
    glowAt(ctx, head.x, head.y, 6 + 12 * level, GLOW, 0.6 * level);
    glowAt(ctx, head.x, head.y, 1.5 + 2.5 * level, [255, 255, 255], 0.9 * level);
  }

  ctx.restore();
}
