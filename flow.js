/* Footer artwork: work arrives, the Autobott mark handles it, results go out. */
(() => {
  "use strict";

  const canvas = document.getElementById("flow");
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;

  // Each job enters on one side and leaves finished on the other.
  const JOBS = [
    ["New enquiry", "Reply sent"],
    ["Missed call", "Call booked"],
    ["Online order", "Stock updated"],
    ["Paid invoice", "Books updated"],
    ["Weekly numbers", "Report ready"],
  ];
  const ORDER = [0, 3, 1, 4, 2];

  // Seconds
  const BUILD = 1.9;   // pixels gather into the mark
  const EVERY = 1.5;   // a new job starts
  const IN = 1.35;     // travel to the mark
  const WORK = 0.3;    // inside the mark
  const OUT = 1.25;    // travel to the result
  const HOLD = 2;      // the result stays lit

  const clamp = (v) => Math.min(Math.max(v, 0), 1);
  const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const gold = (a) => `rgba(224, 166, 58, ${a})`;

  let W = 0, H = 0, scene = null;
  const mouse = { x: -1e4, y: -1e4 };

  /* ---------- Layout ---------- */

  const buildMark = (cx, cy, width) => {
    const height = width * 0.728;
    const shape = new Path2D();
    [[0, 1], [0.155, 1], [0.5, 0.13], [0.845, 1], [1, 1], [0.63, 0.05], [0.59, 0], [0.41, 0], [0.37, 0.05]]
      .forEach(([x, y], i) => shape[i ? "lineTo" : "moveTo"](x * width, y * height));
    shape.closePath();
    const eye = new Path2D();
    eye.arc(width * 0.5, height * 0.835, width * 0.092, 0, TAU);

    const probe = document.createElement("canvas").getContext("2d");
    const cell = width / 38;
    const pixels = [];
    for (let y = cell / 2; y < height; y += cell) {
      for (let x = cell / 2; x < width; x += cell) {
        const inEye = probe.isPointInPath(eye, x, y);
        if (!inEye && !probe.isPointInPath(shape, x, y)) continue;
        const n = pixels.length;
        const angle = hash(n) * TAU;
        const far = width * (0.9 + 1.5 * hash(n + 900));
        pixels.push({
          x: cx - width / 2 + x,
          y: cy - height / 2 + y,
          fromX: Math.cos(angle) * far * 1.5,
          fromY: Math.sin(angle) * far * 0.6,
          wait: hash(n + 400) * 0.45,
          tone: hash(n + 70),
          dist: Math.hypot(x - width / 2, y - height * 0.6) / width,
          down: y / height,
          eye: inEye,
        });
      }
    }
    return { pixels, cell, width, height, cx, cy };
  };

  const curve = (a, b, flat) => {
    const points = [];
    const c1 = flat ? [a[0] + (b[0] - a[0]) * 0.55, a[1]] : [a[0], a[1] + (b[1] - a[1]) * 0.55];
    const c2 = flat ? [a[0] + (b[0] - a[0]) * 0.45, b[1]] : [b[0], a[1] + (b[1] - a[1]) * 0.45];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48, s = 1 - t;
      points.push([0, 1].map((k) => s * s * s * a[k] + 3 * s * s * t * c1[k] + 3 * s * t * t * c2[k] + t * t * t * b[k]));
    }
    return { a, b, c1, c2, points };
  };

  const build = () => {
    const tall = W < 720;
    const jobs = tall ? JOBS.slice(0, 3) : JOBS;
    const size = tall ? 12 : W < 1000 ? 13 : 15;
    const chipH = tall ? 34 : 42;
    const font = `500 ${size}px Inter, sans-serif`;
    ctx.font = font;

    const cx = W / 2;
    const cy = H / 2;
    const mark = buildMark(cx, cy, tall ? Math.min(W * 0.4, 168) : Math.min(W * 0.21, 260));
    const rows = [];

    if (tall) {
      const span = Math.min(W - 24, 460);
      const gap = 8;
      const w = (span - gap * 2) / 3;
      jobs.forEach(([from, to], i) => {
        const x = cx - span / 2 + i * (w + gap);
        const port = cx + (i - 1) * mark.width * 0.3;
        const top = { x, y: 26, w, h: chipH, label: from };
        const end = { x, y: H - 26 - chipH, w, h: chipH, label: to };
        rows.push({
          from: top,
          to: end,
          wireIn: curve([x + w / 2, top.y + chipH], [port, cy - mark.height * 0.62], false),
          wireOut: curve([port, cy + mark.height * 0.62], [x + w / 2, end.y], false),
        });
      });
    } else {
      const span = Math.min(W - 64, 1180);
      const w = Math.max(...JOBS.flat().map((s) => ctx.measureText(s).width)) + 62;
      const pitch = Math.min(84, (H - 90) / jobs.length);
      jobs.forEach(([from, to], i) => {
        const k = i - (jobs.length - 1) / 2;
        const y = cy + k * pitch;
        const port = cy + k * mark.height * 0.17;
        const left = { x: cx - span / 2, y: y - chipH / 2, w, h: chipH, label: from };
        const right = { x: cx + span / 2 - w, y: y - chipH / 2, w, h: chipH, label: to };
        rows.push({
          from: left,
          to: right,
          wireIn: curve([left.x + w, y], [cx - mark.width * 0.6, port], true),
          wireOut: curve([cx + mark.width * 0.6, port], [right.x, y], true),
        });
      });
    }

    // Quiet dot grid, drawn once.
    const scale = canvas.width / W;
    const grid = document.createElement("canvas");
    grid.width = canvas.width;
    grid.height = canvas.height;
    const g = grid.getContext("2d");
    g.scale(scale, scale);
    const step = tall ? 18 : 22;
    const dots = [];
    for (let y = (H / 2) % step; y < H; y += step) {
      for (let x = (W / 2) % step; x < W; x += step) {
        const edge = Math.min(y, H - y) / (H * 0.3);
        const a = 0.13 * clamp(edge);
        g.fillStyle = `rgba(246, 236, 217, ${a})`;
        g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        dots.push([x, y, Math.hypot(x - cx, y - cy), clamp(edge)]);
      }
    }
    scene = { mark, rows, grid, dots, font, tall };
  };

  /* ---------- Drawing ---------- */

  const drawWire = (wire, lit) => {
    ctx.strokeStyle = gold(0.24 + 0.3 * lit);
    ctx.beginPath();
    ctx.moveTo(...wire.a);
    ctx.bezierCurveTo(...wire.c1, ...wire.c2, ...wire.b);
    ctx.stroke();
  };

  // A pulse is a short train of pixels, brightest at the front.
  const drawPulse = (wire, p) => {
    const last = wire.points.length - 1;
    const square = scene.tall ? 4 : 5.5;
    for (let i = 0; i < 9; i++) {
      const at = p - i * 0.032;
      if (at < 0 || at > 1) continue;
      const f = at * last;
      const n = Math.min(Math.floor(f), last - 1);
      const [a, b] = [wire.points[n], wire.points[n + 1]];
      const x = a[0] + (b[0] - a[0]) * (f - n);
      const y = a[1] + (b[1] - a[1]) * (f - n);
      const s = square * (1 - i * 0.07);
      ctx.fillStyle = i ? gold(0.9 * (1 - i / 9)) : "#fff1c9";
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  };

  const drawChip = (chip, lit, done, show) => {
    if (show <= 0) return;
    const { x, y, w, h, label } = chip;
    ctx.globalAlpha = show;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 9);
    ctx.fillStyle = "#0f0d0a";
    ctx.fill();
    ctx.fillStyle = gold(0.14 * lit);
    ctx.fill();
    ctx.strokeStyle = gold(0.3 + 0.7 * lit);
    ctx.stroke();

    ctx.font = scene.font;
    ctx.textBaseline = "middle";
    ctx.fillStyle = `rgba(246, 236, 217, ${0.68 + 0.32 * lit})`;
    if (scene.tall) {
      ctx.textAlign = "center";
      ctx.fillText(label, x + w / 2, y + h / 2 + 1, w - 10);
    } else {
      ctx.textAlign = "left";
      ctx.fillText(label, x + 38, y + h / 2 + 1);
      const ix = x + 21, iy = y + h / 2;
      if (done > 0) {
        // Tick draws itself in.
        ctx.strokeStyle = "#f6c95f";
        ctx.lineWidth = 2.2;
        const one = clamp(done * 2.5), two = clamp(done * 2.5 - 0.7);
        ctx.beginPath();
        ctx.moveTo(ix - 5.5, iy + 0.5);
        ctx.lineTo(ix - 5.5 + 4 * one, iy + 0.5 + 4 * one);
        if (two > 0) ctx.lineTo(ix - 1.5 + 7.5 * two, iy + 4.5 - 8.5 * two);
        ctx.stroke();
        ctx.lineWidth = 1;
      } else {
        const s = 5 + 2 * lit;
        ctx.fillStyle = gold(0.45 + 0.55 * lit);
        ctx.fillRect(ix - s / 2, iy - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
  };

  const drawMark = (t, hits) => {
    const { pixels, cell, width, cx, cy } = scene.mark;
    const heat = hits.reduce((sum, age) => sum + Math.exp(-age * 3.2), 0);

    const ready = smooth((t - BUILD * 0.6) / BUILD);
    const r = width * 0.95;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    glow.addColorStop(0, gold((0.13 + 0.2 * Math.min(heat, 1)) * ready));
    glow.addColorStop(1, gold(0));
    ctx.fillStyle = glow;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    const sweep = (t * 0.32) % 1.9 - 0.4;
    const s = cell * 0.8;
    for (const p of pixels) {
      const k = clamp((t / BUILD - p.wait) / 0.55);
      if (k <= 0) continue;
      const home = 1 - Math.pow(1 - k, 4);
      let x = p.x + p.fromX * (1 - home);
      let y = p.y + p.fromY * (1 - home);

      // Every job sends a ripple through the pixels.
      let bright = 0.2 * p.tone + 0.45 * Math.exp(-Math.pow((p.down * 0.5 + (p.x - cx) / width + 0.25 - sweep) * 9, 2));
      for (const age of hits) {
        const wave = Math.exp(-Math.pow((p.dist - age * 1.1) * 7, 2)) * Math.exp(-age * 1.4);
        bright += wave * 0.9;
        const push = wave * cell * 0.9 / (p.dist + 0.12) * 0.3;
        x += ((p.x - cx) / width) * push * 2;
        y += ((p.y - cy) / width) * push * 2;
      }
      if (p.eye) bright += 0.25 + Math.min(heat, 1) * 0.8;

      // The pointer nudges pixels aside; they spring back when it leaves.
      const dx = x - mouse.x, dy = y - mouse.y;
      const near = Math.hypot(dx, dy);
      const reach = width * 0.24;
      if (near < reach && near > 0) {
        const f = Math.pow(1 - near / reach, 2) * reach * 0.45;
        x += (dx / near) * f;
        y += (dy / near) * f;
        bright += 0.3;
      }

      const b = clamp(bright);
      const red = 196 + 59 * b - 30 * p.down * (1 - b);
      const green = 140 + 100 * b - 34 * p.down * (1 - b);
      const blue = 46 + 150 * b - 14 * p.down * (1 - b);
      ctx.fillStyle = `rgba(${red | 0}, ${green | 0}, ${blue | 0}, ${0.25 + 0.75 * home})`;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  };

  const draw = (t) => {
    const { rows, grid, dots, tall } = scene;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(grid, 0, 0, W, H);

    const order = tall ? [0, 2, 1] : ORDER;
    const show = (i) => smooth((t - BUILD * 0.55 - i * 0.12) / 0.6);
    const state = rows.map(() => ({ start: 0, move: -1, exit: -1, done: 0, lit: 0 }));
    const hits = [];

    const latest = Math.floor((t - BUILD - 0.5) / EVERY);
    for (let n = Math.max(0, latest - 4); n <= latest; n++) {
      const age = t - BUILD - 0.5 - n * EVERY;
      const s = state[order[n % order.length]];
      const arrive = IN + WORK;
      if (age < IN + 0.4) {
        s.start = clamp(age / 0.15) * clamp((IN + 0.4 - age) / 0.5);
        if (age < IN) s.move = smooth(age / IN) * 1.25;
      }
      if (age >= IN) hits.push(age - IN);
      if (age >= arrive && age < arrive + OUT) s.exit = smooth((age - arrive) / OUT) * 1.25;
      const end = age - arrive - OUT * 0.72;
      if (end > 0 && end < HOLD) {
        s.done = clamp(end / 0.35);
        s.lit = clamp(end / 0.15) * clamp((HOLD - end) / 0.5);
      }
    }

    // Dots brighten as each ripple passes.
    for (const age of hits) {
      if (age > 1.8) continue;
      const front = age * Math.min(W, 1100) * 0.42;
      const fade = Math.pow(1 - age / 1.8, 2);
      for (const [x, y, d, edge] of dots) {
        const off = Math.abs(d - front);
        if (off > 46) continue;
        ctx.fillStyle = gold(0.7 * fade * edge * (1 - off / 46));
        ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
      }
    }

    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    rows.forEach((row, i) => {
      ctx.globalAlpha = show(i);
      drawWire(row.wireIn, state[i].start);
      drawWire(row.wireOut, state[i].exit >= 0 ? 1 : state[i].lit);
    });
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    rows.forEach((row, i) => {
      if (state[i].move >= 0) drawPulse(row.wireIn, state[i].move);
      if (state[i].exit >= 0) drawPulse(row.wireOut, state[i].exit);
    });
    drawMark(t, hits);
    rows.forEach((row, i) => {
      drawChip(row.from, state[i].start, 0, show(i));
      drawChip(row.to, state[i].lit, state[i].lit > 0 ? state[i].done : 0, show(i));
    });
  };

  /* ---------- Running ---------- */

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const CALM = 7.6; // a finished moment, for people who prefer no motion
  let clock = 0, last = 0, frame = 0, visible = false;

  const paint = () => { if (scene) draw(still.matches ? CALM : clock); };

  const loop = (now) => {
    frame = 0;
    if (!visible || still.matches) return;
    clock += Math.min(now - last, 60) / 1000;
    last = now;
    paint();
    frame = requestAnimationFrame(loop);
  };

  const wake = () => {
    if (still.matches) paint();
    else if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    W = w;
    H = h;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    build();
    paint();
  };

  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const box = canvas.getBoundingClientRect();
    mouse.x = e.clientX - box.left;
    mouse.y = e.clientY - box.top;
  });
  canvas.addEventListener("pointerleave", () => { mouse.x = mouse.y = -1e4; });

  new ResizeObserver(resize).observe(canvas);
  // Starts once a good part of it is on screen, so the build-up is seen.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && (clock > 0 || entry.intersectionRatio >= 0.35);
    wake();
  }, { threshold: [0, 0.35] }).observe(canvas);
  still.addEventListener("change", wake);
  document.fonts.ready.then(() => { if (scene) { build(); paint(); } });
  resize();
})();
