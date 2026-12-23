(() => {
  "use strict";

  /* ---------- Mobile menu ---------- */

  const burger = document.querySelector(".burger");
  const menu = document.getElementById("mobile-menu");
  const overlay = document.querySelector(".overlay");

  const isOpen = () => burger.getAttribute("aria-expanded") === "true";

  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
    overlay.hidden = !open;
    document.body.classList.toggle("menu-open", open);
  };

  burger.addEventListener("click", () => setMenu(!isOpen()));
  overlay.addEventListener("click", () => setMenu(false));

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setMenu(false);
      burger.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 720 && isOpen()) setMenu(false);
  });

  /* ---------- Stat count-up ---------- */

  const values = [...document.querySelectorAll(".stat-value")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Without these the final values already in the markup are left as they are.
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const render = (el, value) => {
    el.textContent = value.toFixed(Number(el.dataset.decimals)) + el.dataset.suffix;
  };

  const countUp = (el, i) => {
    const target = Number(el.dataset.target);
    const duration = 1500 + i * 80;
    const startAt = performance.now() + 480 + i * 90;

    const tick = (now) => {
      const t = Math.min(Math.max((now - startAt) / duration, 0), 1);
      render(el, target * easeOutCubic(t));
      if (t < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        countUp(entry.target, values.indexOf(entry.target));
      });
    },
    { threshold: 0.25 }
  );

  values.forEach((el) => {
    render(el, 0);
    observer.observe(el);
  });
})();
