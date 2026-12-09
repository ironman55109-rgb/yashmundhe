(() => {
  const root = document.documentElement, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

  // Always open at the top. "instant" bypasses the CSS smooth-scroll so the reset never animates.
  const toTop = () => scrollTo({ top: 0, left: 0, behavior: "instant" });
  const clearHash = () => location.hash && history.replaceState(null, "", location.pathname + location.search);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  clearHash(); toTop();
  addEventListener("beforeunload", toTop);                       // reload / leave: next visit starts at 0
  addEventListener("pageshow", (e) => { if (e.persisted) { clearHash(); toTop(); } }); // back/forward cache
  addEventListener("load", () => { clearHash(); toTop(); window.ScrollTrigger && ScrollTrigger.refresh(); });
  const menu = $(".menu-toggle"), nav = $(".nav"), bar = $(".topbar");
  const setMenu = (o) => { nav.classList.toggle("open", o); menu.setAttribute("aria-expanded", o); menu.textContent = o ? "×" : "☰"; };
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  $$(".nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
  const onScroll = () => bar.classList.toggle("solid", scrollY > 40); onScroll(); addEventListener("scroll", onScroll, { passive: true });

  // Without GSAP or with reduced motion, show everything and set final values.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger) {
    root.classList.add("static"); $$("[data-n]").forEach((n) => (n.textContent = n.dataset.n)); return;
  }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.clearScrollMemory("manual"); // ScrollTrigger must not restore a saved position either
  const ease = "power3.out";

  gsap.set(".line-in", { y: 0, yPercent: 110 });
  gsap.timeline({ defaults: { ease } })
    .to(".line-in", { y: 0, yPercent: 0, duration: 1.1, stagger: 0.14 }, 0.1)
    .to(".hero-copy>*:not(h1)", { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 0.5)
    .fromTo(".hero-art", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1 }, 0.4)
    .fromTo(".halo", { scaleY: 0 }, { scaleY: 1, duration: 1.2 }, 0.3)
    .fromTo(".portrait img", { clipPath: "inset(100% 0 0 0)", scale: 1.1 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: 1.5 }, 0.5)
    .from(".chip,.mini", { opacity: 0, scale: 0.7, duration: 0.8, stagger: 0.15 }, 1.3)
    .fromTo(".stroke", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8 }, 0.8);

  gsap.set(".label,.section h2,.about-grid>*,.stat,.skill-grid .card,.project-card,.ph,.timeline article,.cert,.contact>*", { y: 34 });
  ScrollTrigger.batch(".label,.section h2,.about-grid>*,.stat,.skill-grid .card,.project-card,.ph,.timeline article,.cert,.contact>*", {
    start: "top 88%", once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease, overwrite: true })
  });

  // Counters, ring and timeline rail
  $$("[data-n]").forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => {
    const o = { v: 0 }; gsap.to(o, { v: +el.dataset.n, duration: 1.4, ease, onUpdate: () => (el.textContent = Math.round(o.v)) }); } }));
  gsap.fromTo(".arc", { strokeDashoffset: 1 }, { strokeDashoffset: 0.22, duration: 1.6, ease, scrollTrigger: { trigger: ".project-card", start: "top 80%", once: true } });
  gsap.fromTo(".rail", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 70%", scrub: 0.4 } });
  gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { scrub: 0.2, start: 0, end: "max" } });
  gsap.to(".hero-art", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".hero", scrub: 0.6, start: "top top", end: "bottom top" } });

  $$(".nav a[href^='#']:not(.btn)").forEach((a) => { const t = $(a.getAttribute("href"));
    t && ScrollTrigger.create({ trigger: t, start: "top 50%", end: "bottom 50%", toggleClass: { targets: a, className: "active" } }); });

  // Hero spotlight, image parallax and magnetic buttons
  gsap.to(".portrait img", { yPercent: -5, ease: "none", scrollTrigger: { trigger: ".hero", scrub: 0.8, start: "top top", end: "bottom top" } });
  if (matchMedia("(pointer:fine)").matches) {
    const hero = $(".hero");
    hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); hero.style.setProperty("--mx", e.clientX - r.left + "px"); hero.style.setProperty("--my", e.clientY - r.top + "px"); });
    $$(".btn").forEach((b) => { const x = gsap.quickTo(b, "x", { duration: 0.5, ease }), y = gsap.quickTo(b, "y", { duration: 0.5, ease });
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.25); });
      b.addEventListener("pointerleave", () => { x(0); y(0); }); });
  }

  // Subtle 3D tilt on fine pointers
  if (matchMedia("(pointer:fine)").matches) $$(".tilt").forEach((el) => {
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease }), ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease });
    gsap.set(el, { transformPerspective: 1000 });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 8); rx(-((e.clientY - r.top) / r.height - 0.5) * 8); });
    el.addEventListener("pointerleave", () => { rx(0); ry(0); });
  });
})();
