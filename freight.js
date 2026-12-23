(() => {
  "use strict";

  const CDN = "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
  const CLIP_1080 = CDN + "e02bb27f-80d8-445f-a03e-1b609dac4261.mp4";
  const CLIP_720 = CDN + "e8eb434f-d097-4b1b-b9e6-c8b46fa43040.mp4";
  const KNEE_CLIP = 0.46; // clip progress when the last block leaves the screen
  const EASE = 0.22;
  const MIN_STEP = 1 / 60;

  const track = document.getElementById("track");
  const scene = document.getElementById("scene");
  const last = document.getElementById("last");
  const video = document.getElementById("clip");

  const clamp = (v) => Math.min(Math.max(v, 0), 1);

  const light = matchMedia("(max-width: 900px)").matches ||
    Boolean(navigator.connection && navigator.connection.saveData);
  video.src = light ? CLIP_720 : CLIP_1080;

  /* ---------- Layout ---------- */

  let top = 0, view = 1, end = 1, knee = 0.5;

  const measure = () => {
    view = scene.offsetHeight;
    const bottom = last.offsetTop + last.offsetHeight;
    end = bottom + 0.6 * view;
    knee = bottom / end;
    track.style.height = end + view + "px";
    top = track.getBoundingClientRect().top + scrollY;
  };

  /* ---------- Scroll -> clip time ---------- */

  const clipTime = (el = video) => {
    const p = clamp((scrollY - top) / end);
    const progress = p < knee
      ? (p / knee) * KNEE_CLIP
      : KNEE_CLIP + ((p - knee) / (1 - knee)) * (1 - KNEE_CLIP);
    return progress * ((el.duration || 5.04) - 1 / 48);
  };

  let cur = 0, frame = 0, external = false;

  const seek = () => {
    if (external || video.readyState < 1 || video.seeking) return;
    if (Math.abs(cur - video.currentTime) > MIN_STEP) video.currentTime = cur;
  };

  const tick = () => {
    frame = 0;
    if (external) return;
    const target = clipTime();
    cur += (target - cur) * EASE;
    if (Math.abs(target - cur) < 0.001) cur = target;
    seek();
    if (cur !== target) wake();
  };

  // The loop sleeps once the clip has caught up with the scroll position.
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

  const relayout = () => { measure(); wake(); };

  measure();
  cur = clipTime();

  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", relayout);
  addEventListener("load", relayout);
  if (document.fonts) document.fonts.ready.then(relayout);
  video.addEventListener("loadedmetadata", () => { cur = clipTime(); seek(); wake(); });
  video.addEventListener("seeked", seek);

  /* ---------- Recorder mode (?rec=1) ---------- */

  if (new URLSearchParams(location.search).get("rec") !== "1") return;

  history.scrollRestoration = "manual";
  document.documentElement.style.scrollBehavior = "auto";

  const probe = document.createElement("i");
  probe.style.cssText = "position:fixed;width:0;height:0;pointer-events:none";
  document.body.append(probe);

  const run = probe.animate(
    [
      { opacity: 0, offset: 0 },
      { opacity: 0, offset: 0.03, easing: "cubic-bezier(.45,.05,.55,.95)" },
      { opacity: 1, offset: 0.94 },
      { opacity: 1, offset: 1 },
    ],
    { duration: 6500, fill: "both" }
  );

  // Runs 0.9 viewport past the track so the testimonials scroll in.
  const scrollToRun = () =>
    scrollTo(0, top + Number(getComputedStyle(probe).opacity) * (end + 0.9 * view));

  const play = () => {
    if (external) return;
    scrollToRun();
    if (run.playState !== "finished") requestAnimationFrame(play);
  };
  requestAnimationFrame(play);

  // For frame-by-frame recorders: t in seconds. The caller does the seeking,
  // so the live loop is switched off to keep the output deterministic.
  window.__recTime = (el, t) => {
    external = true;
    run.pause();
    run.currentTime = Math.min(Math.max(t * 1000, 0), 6500);
    measure();
    scrollToRun();
    return clipTime(el || video);
  };
})();
