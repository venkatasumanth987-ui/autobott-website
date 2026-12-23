/* Services artwork: one set of gold pixels that rebuilds itself into a
   picture of whichever service is being read. */
(() => {
  "use strict";

  const canvas = document.getElementById("services-art");
  const ctx = canvas.getContext("2d");
  const rows = [...document.querySelectorAll(".service")];
  const COLS = 32;
  const ROWS = 28;

  const clamp = (v) => Math.min(Math.max(v, 0), 1);
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------- Pictures, on a 32 x 28 grid. Tone 1 is quiet, 2 is bright. ---------- */

  const picture = (paint) => {
    const cells = new Map();
    const box = (x, y, w, h, tone = 2) => {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) cells.set(j * COLS + i, tone);
    };
    const frame = (x, y, w, h, tone = 2) => {
      box(x, y, w, 1, tone); box(x, y + h - 1, w, 1, tone);
      box(x, y, 1, h, tone); box(x + w - 1, y, 1, h, tone);
    };
    const clear = (x, y) => cells.delete(y * COLS + x);
    paint(box, frame, clear);
    return [...cells].map(([n, tone]) => ({ x: n % COLS, y: Math.floor(n / COLS), tone }));
  };

  const wave = (v) => Math.exp(-v * v);

  // `live` keeps each finished picture moving: extra light for a cell at time t.
  const PICTURES = [
    { // Workflow: one trigger, three branches
      cells: picture((box, frame) => {
        box(1, 10, 8, 8);
        box(9, 14, 5, 1, 1); box(14, 4, 1, 21, 1);
        for (const y of [4, 14, 24]) box(15, y, 7, 1, 1);
        for (const y of [1, 11, 21]) { frame(22, y, 8, 7); box(25, y + 3, 2, 1, 1); }
      }),
      live: (x, y, t) => wave((x - ((t * 16) % 44) + 6) / 2.6),
    },
    { // Chat: a question being typed, an answer below
      cells: picture((box, frame, clear) => {
        frame(1, 1, 22, 13); frame(2, 2, 20, 11);
        for (const [x, y] of [[1, 1], [22, 1], [1, 13], [22, 13]]) clear(x, y);
        box(4, 14, 4, 1); box(4, 15, 3, 1); box(4, 16, 2, 1); box(4, 17, 1, 1);
        for (const x of [6, 11, 16]) box(x, 6, 2, 3);
        box(12, 17, 19, 9, 1);
        for (const [x, y] of [[12, 17], [30, 17], [12, 25], [30, 25]]) clear(x, y);
        for (let x = 15; x < 28; x++) clear(x, 20);
        for (let x = 15; x < 24; x++) clear(x, 22);
      }),
      live: (x, y, t) => (y > 5 && y < 9 && x > 4 && x < 19
        ? 1.1 * Math.max(Math.sin(t * 5 - Math.floor((x - 6) / 5) * 1.1), 0) : 0),
    },
    { // Web app: a dashboard
      cells: picture((box, frame) => {
        frame(1, 1, 30, 26); box(2, 6, 28, 1, 1);
        for (const x of [3, 6, 9]) box(x, 3, 2, 2);
        for (const y of [9, 12, 15, 18]) box(3, y, 5, 1, 1);
        box(10, 7, 1, 19, 1);
        [[13, 7], [17, 11], [21, 9], [25, 15]].forEach(([x, h]) => box(x, 25 - h, 3, h));
      }),
      live: (x, y, t) => (y > 8 && x > 12 && x < 29 && y < 25
        ? 0.9 * wave((25 - y - 8 - 7 * Math.sin(t * 1.8 + x * 0.25)) / 2.4) : 0),
    },
    { // Website: a page and the click it is made for
      cells: picture((box, frame) => {
        frame(1, 1, 30, 26); box(2, 5, 28, 1, 1); box(3, 3, 2, 1); box(6, 3, 2, 1); box(12, 3, 14, 1, 1);
        box(5, 9, 16, 2); box(5, 12, 11, 2);
        box(5, 16, 13, 1, 1); box(5, 18, 10, 1, 1);
        box(5, 21, 10, 4);
        for (let i = 0; i < 7; i++) box(18, 16 + i, i + 1, 1);
        box(18, 23, 3, 1); box(20, 24, 2, 1); box(21, 25, 2, 1);
      }),
      live: (x, y, t) => {
        const beat = wave(((t % 1.8) - 0.4) * 5);
        return y > 20 && x < 15 && x > 4 && y < 25 ? beat * 1.2 : wave((y - ((t * 14) % 46)) / 2) * 0.5;
      },
    },
    { // Store: a cart
      cells: picture((box) => {
        box(1, 3, 5, 2); box(5, 5, 2, 3); box(6, 8, 2, 5); box(7, 13, 2, 5);
        box(9, 7, 21, 1); box(9, 16, 18, 2);
        for (let i = 0; i < 6; i++) box(10 + i * 3, 8, 1, 8, 1);
        box(29, 8, 1, 3); box(28, 11, 1, 3); box(27, 14, 1, 2);
        box(9, 11, 19, 1, 1);
        box(9, 20, 18, 1, 1);
        box(10, 22, 4, 4); box(22, 22, 4, 4);
        box(14, 2, 5, 4, 1); box(21, 1, 4, 5);
      }),
      live: (x, y, t) => (y < 6 && x > 13
        ? 0.8 * Math.max(Math.sin(t * 3 + (x > 20 ? 1.8 : 0)), 0) : wave((x - ((t * 15) % 48)) / 2.6) * 0.8),
    },
    { // Brand: shapes and type
      cells: picture((box) => {
        for (let y = 0; y < 14; y++) {
          for (let x = 0; x < 14; x++) {
            const d = Math.hypot(x - 6.5, y - 6.5);
            if (d < 7 && d > 4.6) box(x + 1, y, 1, 1);
          }
        }
        for (let i = 0; i < 13; i++) box(24 - Math.floor(i / 2), 1 + i, 1 + Math.floor(i / 2) * 2, 1, 1);
        box(1, 16, 12, 11, 1); box(4, 19, 6, 5);
        box(16, 16, 15, 3); box(16, 21, 11, 2, 1); box(16, 25, 14, 2, 1);
      }),
      live: (x, y, t) => {
        const part = (y > 14 ? 2 : 0) + (x > 14 ? 1 : 0);
        return 0.8 * wave((((t * 1.3) % 4) - [0, 1, 3, 2][part] - 0.5) * 2.2);
      },
    },
    { // Integrations: two systems swapping data
      cells: picture((box, frame) => {
        for (const x of [0, 22]) {
          frame(x, 4, 10, 20); box(x + 2, 7, 6, 2, 1); box(x + 2, 11, 6, 2, 1); box(x + 2, 15, 6, 2, 1); box(x + 4, 20, 2, 2);
        }
        box(12, 10, 7, 1); box(17, 8, 1, 5); box(18, 9, 1, 3); box(19, 10, 1, 1);
        box(13, 18, 7, 1); box(14, 16, 1, 5); box(13, 17, 1, 3); box(12, 18, 1, 1);
      }),
      live: (x, y, t) => {
        const at = (t * 13) % 40 - 4;
        return y < 14 ? wave((x - at) / 2.4) : wave((31 - x - at) / 2.4);
      },
    },
    { // Care: a shield, checked
      cells: picture((box) => {
        for (let y = 0; y < 27; y++) {
          const half = y < 13 ? 12 : Math.round(12 * Math.sqrt(1 - Math.pow((y - 13) / 14.5, 2)));
          const top = y < 2;
          if (top) box(16 - half, y, half * 2, 1);
          else { box(16 - half, y, 2, 1); box(14 + half, y, 2, 1); }
          if (y > 24) box(16 - half, y, half * 2, 1);
        }
        for (let i = 0; i < 4; i++) box(10 + i, 13 + i, 2, 2);
        for (let i = 0; i < 8; i++) box(14 + i, 16 - i, 2, 2);
      }),
      live: (x, y, t) => wave((x + y - ((t * 22) % 90)) / 3.4),
    },
  ];

  /* ---------- Pixels ---------- */

  const COUNT = Math.max(...PICTURES.map((p) => p.cells.length));
  const MORPH = 0.95;

  // Spare pixels share a cell, so every picture uses the same set.
  const plan = PICTURES.map(({ cells }, k) => {
    const mixed = cells
      .map((cell, i) => ({ cell, key: cell.x * 0.6 + cell.y + hash(i + k * 500) * 16 }))
      .sort((a, b) => a.key - b.key)
      .map((o) => o.cell);
    return Array.from({ length: COUNT }, (_, i) => mixed[Math.floor((i * mixed.length) / COUNT)]);
  });

  const pixels = plan[0].map((cell, i) => ({
    x: COLS / 2 + (hash(i) - 0.5) * COLS * 1.3,
    y: ROWS / 2 + (hash(i + 700) - 0.5) * ROWS * 1.3,
    tone: 0,
    fromX: 0, fromY: 0, fromTone: 0,
    wait: hash(i + 300) * 0.35,
    bend: (hash(i + 40) - 0.5) * 9,
  }));

  let W = 0, H = 0, cell = 0, offX = 0, offY = 0;
  let active = 0, changed = 0, clock = 0;

  const show = (index) => {
    if (index === active) return;
    active = index;
    changed = clock;
    for (const p of pixels) { p.fromX = p.x; p.fromY = p.y; p.fromTone = p.tone; }
    rows.forEach((row, i) => row.classList.toggle("on", i === active));
  };

  const draw = (instant) => {
    const target = plan[active];
    const { live } = PICTURES[active];
    const since = instant ? 1e3 : clock - changed;
    ctx.clearRect(0, 0, W, H);

    // The unlit display behind the picture.
    ctx.fillStyle = "rgba(246, 236, 217, .085)";
    const pin = Math.max(Math.round(cell * 0.18), 1);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        ctx.fillRect(Math.round(offX + (x + 0.5) * cell - pin / 2), Math.round(offY + (y + 0.5) * cell - pin / 2), pin, pin);
      }
    }

    const size = cell * 0.8;
    pixels.forEach((p, i) => {
      const to = target[i];
      const k = clamp((since - p.wait) / (MORPH - 0.35));
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const arc = Math.sin(e * Math.PI) * p.bend;
      const dx = to.x - p.fromX, dy = to.y - p.fromY;
      const long = Math.hypot(dx, dy) || 1;
      p.x = p.fromX + dx * e - (dy / long) * arc * Math.min(long / 8, 1);
      p.y = p.fromY + dy * e + (dx / long) * arc * Math.min(long / 8, 1);
      p.tone = p.fromTone + (to.tone - p.fromTone) * e;

      const extra = k === 1 && !instant ? live(to.x, to.y, since) * clamp((since - MORPH) * 2) : 0;
      const b = clamp((p.tone - 1) * 0.42 + extra * 0.75 + Math.sin(e * Math.PI) * 0.4);
      const a = clamp(0.35 + 0.65 * Math.max(p.tone - 1, 0) + extra) * clamp(p.tone * 2);
      // Mixed with the page colour, not see-through, so doubled pixels match single ones.
      const mix = (from, to) => Math.round(from + (to - from) * a);
      ctx.fillStyle = `rgb(${mix(11, 204 + 51 * b)}, ${mix(10, 146 + 94 * b)}, ${mix(9, 48 + 150 * b)})`;
      ctx.fillRect(offX + (p.x + 0.5) * cell - size / 2, offY + (p.y + 0.5) * cell - size / 2, size, size);
    });
  };

  /* ---------- Which service is being read ---------- */

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const split = matchMedia("(min-width: 901px)");
  let hovered = -1;

  const follow = () => {
    if (hovered >= 0) return show(hovered);
    const line = innerHeight * 0.42;
    let best = 0, gap = Infinity;
    rows.forEach((row, i) => {
      const box = row.getBoundingClientRect();
      const d = Math.abs((box.top + box.bottom) / 2 - line);
      if (d < gap) { gap = d; best = i; }
    });
    show(best);
  };

  rows.forEach((row, i) => {
    row.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hovered = i; });
    row.addEventListener("pointerleave", () => { hovered = -1; });
  });

  /* ---------- Running ---------- */

  let last = 0, frame = 0, visible = false;

  const loop = (now) => {
    frame = 0;
    if (!visible || still.matches) return;
    clock += Math.min(now - last, 60) / 1000;
    last = now;
    if (split.matches) follow();
    // Stacked layout: the picture is off screen while reading, so it plays through.
    else if (clock - changed > 3.4) show((active + 1) % rows.length);
    draw(false);
    frame = requestAnimationFrame(loop);
  };

  const wake = () => {
    if (still.matches) draw(true);
    else if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    W = w;
    H = h;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    cell = Math.min(W / COLS, H / ROWS);
    offX = split.matches ? 0 : (W - cell * COLS) / 2;
    offY = (H - cell * ROWS) / 2;
    draw(still.matches);
  };

  for (const p of pixels) { p.fromX = p.x; p.fromY = p.y; }
  rows[0].classList.add("on");
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }, { threshold: 0.2 }).observe(canvas);
  still.addEventListener("change", wake);
  addEventListener("scroll", () => {
    if (still.matches && split.matches) { follow(); draw(true); }
  }, { passive: true });
  resize();
})();
