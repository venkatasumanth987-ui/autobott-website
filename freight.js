(() => {
  "use strict";

  /* The freight train, cut from a still of the original film and repainted in
     black and gold. The ground always slides back under it, so it only ever
     drives forward; scrolling moves it down the screen and adds speed. */

  const STILL = "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/5e018553-cb8a-420a-819f-fcdfa08e5df0.jpg";
  const PW = 1600, PH = 900, MID = 784; // the still, and its track centre

  // Where each part sits in the still: [top, bottom].
  const ENGINE = [438, 716]; // includes the wagon it is coupled to
  const WAGONS = [[330, 438], [239, 330], [124, 239], [0, 124], [330, 438]];
  const TRACK = [770, 879]; // one repeat of the sleepers
  const TRAIN_LEN = [ENGINE, ...WAGONS].reduce((sum, [a, b]) => sum + b - a, 0);

  const track = document.getElementById("track");
  const scene = document.getElementById("scene");
  const last = document.getElementById("last");
  const intro = document.querySelector(".intro");
  const canvas = document.getElementById("train");
  const ctx = canvas.getContext("2d", { alpha: false });
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

  /* ---------- Layout: works even if the picture cannot load ---------- */

  let top = 0, end = 1, arrive = 0.3;

  const measure = () => {
    const view = scene.offsetHeight;
    end = last.offsetTop + last.offsetHeight + 0.6 * view;
    arrive = (intro.offsetTop + intro.offsetHeight - 0.4 * view) / end;
    track.style.height = end + view + "px";
    top = track.getBoundingClientRect().top + scrollY;
  };

  // 0 while the title is on screen, 1 when the train has fully arrived.
  const place = () => clamp(((scrollY - top) / end - arrive) / (0.84 - arrive));

  // Phones dim the scene behind the text; this lifts it once the text has gone.
  let dim = "";
  const lift = () => {
    const view = scene.offsetHeight;
    const gone = clamp((scrollY - top - (end - 1.1 * view)) / (0.4 * view));
    const next = (1 - gone).toFixed(2);
    if (next !== dim) scene.style.setProperty("--dim", (dim = next));
  };

  let onResize = () => {};
  const relayout = () => { measure(); lift(); onResize(); };
  measure();
  lift();
  addEventListener("scroll", lift, { passive: true });
  addEventListener("resize", relayout);
  addEventListener("load", relayout);
  if (document.fonts) document.fonts.ready.then(relayout);

  /* ---------- The scene ---------- */

  const sheet = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };

  const start = (photo) => {
    const source = sheet(PW, PH);
    const sg = source.getContext("2d", { willReadFrequently: true });
    sg.drawImage(photo, 0, 0, PW, PH);

    /* Repaint: red becomes gold, white becomes champagne, the rest warm black. */
    const image = sg.getImageData(0, 0, PW, PH), d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const light = r * 0.3 + g * 0.59 + b * 0.11;
      const red = clamp((r - Math.max(g, b) - 14) / 40);
      const x = (i / 4) % PW, y = Math.floor(i / 4 / PW);
      const box = x > 742 && x < 826 && y < 440;
      const pale = box ? clamp((light - 80) / 60) * (1 - red) : 0;
      const engine = x > 740 && x < 831 && y > 505 && y < 716;
      const plain = (1 - red - pale) * (engine ? 1.08 : 0.8);
      const gold = r * 1.12;
      d[i] = gold * red + light * 1.02 * pale + light * plain;
      d[i + 1] = gold * 0.72 * red + light * 0.85 * pale + light * 0.87 * plain;
      d[i + 2] = gold * 0.24 * red + light * 0.54 * pale + light * 0.66 * plain;
    }
    sg.putImageData(image, 0, 0);

    // Track strip that repeats without a seam, soft at both sides.
    const [T0, T1] = TRACK, repeat = T1 - T0, SIDE = 92, BLEND = 20;
    const rails = sheet(SIDE * 2, repeat);
    const rg = rails.getContext("2d");
    rg.drawImage(source, MID - SIDE, T0, SIDE * 2, repeat, 0, 0, SIDE * 2, repeat);
    for (let i = 0; i < BLEND; i++) {
      rg.globalAlpha = (i + 1) / BLEND;
      rg.drawImage(source, MID - SIDE, T0 - BLEND + i, SIDE * 2, 1, 0, repeat - BLEND + i, SIDE * 2, 1);
    }
    rg.globalAlpha = 1;
    rg.globalCompositeOperation = "destination-in";
    const soft = rg.createLinearGradient(0, 0, SIDE * 2, 0);
    soft.addColorStop(0, "rgba(0,0,0,0)");
    soft.addColorStop(0.2, "#000");
    soft.addColorStop(0.8, "#000");
    soft.addColorStop(1, "rgba(0,0,0,0)");
    rg.fillStyle = soft;
    rg.fillRect(0, 0, SIDE * 2, repeat);

    // The whole train as one picture: engine at the bottom, wagons behind.
    const HALF = 46;
    const train = sheet(HALF * 2, TRAIN_LEN);
    const tg = train.getContext("2d");
    let y = TRAIN_LEN;
    for (const [a, b] of [ENGINE, ...WAGONS]) {
      y -= b - a;
      const half = a === ENGINE[0] ? HALF : 38;
      tg.drawImage(source, MID + (a === ENGINE[0] ? 2 : 0) - half, a, half * 2, b - a, HALF - half, y, half * 2, b - a);
    }
    // Trim the photo's own track from around the engine's nose.
    tg.globalCompositeOperation = "destination-in";
    tg.filter = "blur(.7px)";
    const n = TRAIN_LEN;
    tg.beginPath();
    tg.moveTo(8, -4);
    tg.lineTo(84, -4);
    tg.lineTo(84, n - 212);
    tg.lineTo(89, n - 205);
    tg.lineTo(89, n - 62);
    tg.lineTo(85, n - 34);
    tg.quadraticCurveTo(72, n - 6, 46, n - 5);
    tg.quadraticCurveTo(20, n - 6, 7, n - 34);
    tg.lineTo(3, n - 62);
    tg.lineTo(3, n - 205);
    tg.lineTo(8, n - 212);
    tg.fill();

    const glow = sheet(256, 256);
    const gg = glow.getContext("2d");
    const halo = gg.createRadialGradient(128, 128, 0, 128, 128, 128);
    halo.addColorStop(0, "rgba(255,214,130,.55)");
    halo.addColorStop(0.35, "rgba(240,180,80,.18)");
    halo.addColorStop(1, "rgba(240,180,80,0)");
    gg.fillStyle = halo;
    gg.fillRect(0, 0, 256, 256);

    /* Pre-scaled copies, so each frame only moves pictures around. */
    let W = 0, H = 0, s = 1, dpr = 1, tile, strip, body;

    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = canvas.width = Math.round(scene.clientWidth * dpr);
      H = canvas.height = Math.round(scene.clientHeight * dpr);
      s = (0.93 * H) / TRAIN_LEN;
      const h = Math.round(PH * s);

      // Mirrored copies continue the ground downwards and past the sides.
      tile = sheet(W, h * 2);
      const g = tile.getContext("2d");
      g.imageSmoothingQuality = "high";
      const x0 = W / 2 - MID * s;
      for (const down of [1, -1]) {
        for (const [flip, x] of [[1, x0], [-1, x0], [-1, x0 + 2 * PW * s]]) {
          g.setTransform(flip * s, 0, 0, down * s, x, down > 0 ? 0 : h * 2);
          g.drawImage(source, 0, 0);
        }
      }

      strip = sheet(Math.round(SIDE * 2 * s), Math.round(repeat * s) * 8);
      const p = strip.getContext("2d");
      p.imageSmoothingQuality = "high";
      const one = Math.round(repeat * s);
      for (let i = 0; i < 8; i++) p.drawImage(rails, 0, i * one, strip.width, one + 1);

      body = sheet(Math.round(train.width * s), Math.round(TRAIN_LEN * s));
      const b = body.getContext("2d");
      b.imageSmoothingQuality = "high";
      b.drawImage(train, 0, 0, body.width, body.height);
    };

    let nose = 0, travelled = 0;

    const draw = () => {
      const mid = W / 2;
      for (let y = -(travelled % tile.height); y < H; y += tile.height) ctx.drawImage(tile, 0, Math.round(y));
      for (let y = -(travelled % strip.height); y < H; y += strip.height) {
        ctx.drawImage(strip, Math.round(mid - strip.width / 2), Math.round(y));
      }

      const tip = nose * H * 0.96;
      if (nose > 0) {
        // Shade the ground beside the train, then light the line ahead of it.
        ctx.fillStyle = "rgba(0,0,0,.35)";
        ctx.fillRect(mid - 43 * s, 0, 86 * s, Math.max(0, tip - 40 * s));
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(glow, mid - 120 * s, tip - 110 * s, 240 * s, 330 * s);
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(body, mid - body.width / 2, tip - body.height);
        ctx.globalCompositeOperation = "lighter";
        for (const side of [-24, 28]) ctx.drawImage(glow, mid + (side - 26) * s, tip - 60 * s, 52 * s, 52 * s);
        ctx.globalCompositeOperation = "source-over";
      }
    };

    /* ---------- Loop: runs only while the scene is on screen ---------- */

    let visible = false, frame = 0, before = 0, lastY = scrollY, boost = 0;

    const tick = (now) => {
      frame = 0;
      const dt = Math.min((now - before) / 1000, 0.05);
      before = now;
      const target = place();
      const moved = Math.abs(scrollY - lastY);
      lastY = scrollY;
      if (calm) {
        nose = target;
        travelled = target * H * 1.5;
      } else {
        const ease = 1 - Math.exp(-dt * 5);
        nose += (target - nose) * ease;
        if (target === 0 && nose < 0.002) nose = 0;
        boost += (Math.min(moved / Math.max(dt, 0.008), 1400) * 0.3 - boost) * ease;
        travelled += (190 + boost) * dpr * dt;
      }
      draw();
      if (!calm) wake();
    };

    const wake = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };

    let width = 0, height = 0;
    onResize = () => {
      if (scene.clientWidth !== width || scene.clientHeight !== height) {
        width = scene.clientWidth;
        height = scene.clientHeight;
        build();
        draw();
      }
      wake();
    };

    nose = place();
    onResize();

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      before = performance.now();
      lastY = scrollY;
      wake();
    }).observe(scene);
    addEventListener("scroll", wake, { passive: true });
    document.addEventListener("visibilitychange", () => { before = performance.now(); wake(); });
  };

  // If the picture cannot load, the section keeps its plain dark background.
  const photo = new Image();
  photo.crossOrigin = "anonymous";
  photo.onload = () => start(photo);
  photo.src = STILL;
})();
