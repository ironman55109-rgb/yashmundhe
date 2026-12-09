(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Mobile navigation
  const menu = $(".menu-toggle"), nav = $(".nav");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "×" : "☰";
  };
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  $$(".nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  // Animations need GSAP and a motion-friendly visitor; otherwise show everything.
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !window.gsap || !window.ScrollTrigger) { root.classList.add("static"); return; }
  gsap.registerPlugin(ScrollTrigger);
  const ease = "power3.out";

  // Page-load intro
  gsap.timeline({ defaults: { ease } })
    .to(".line-in", { y: 0, yPercent: 0, duration: 1.1, stagger: 0.12 }, 0.1)
    .to(".hero-copy > *:not(h1)", { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 0.5)
    .fromTo(".hero-art", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 1 }, 0.4)
    .fromTo(".chart-bars i", { scaleY: 0.1 }, { scaleY: 1, duration: 0.9, stagger: 0.07 }, 0.8);
  gsap.set(".line-in", { yPercent: 110 });
  gsap.set(".art-card", { rotation: 4 });

  // Scroll reveals, staggered per batch
  const items = ".section-label,.section-content h2,.about-text,.about-meta,.project-card,.skill-grid article,.empty-project,.timeline article,.cert-block,.extra-grid article,.contact>*";
  gsap.set(items, { y: 36 });
  ScrollTrigger.batch(items, {
    start: "top 88%", once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease, overwrite: true })
  });

  // Parallax and scroll progress
  gsap.to(".hero-art", { yPercent: -8, ease: "none", scrollTrigger: { trigger: ".hero", scrub: 0.6, start: "top top", end: "bottom top" } });
  gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { scrub: 0.2, start: 0, end: "max" } });
  $$(".section-content h2").forEach((h) => gsap.to(h, { y: -18, ease: "none", scrollTrigger: { trigger: h, scrub: 0.8, start: "top bottom", end: "bottom top" } }));

  // Active nav link
  $$(".nav a[href^='#']:not(.nav-contact)").forEach((a) => {
    const target = $(a.getAttribute("href"));
    if (target) ScrollTrigger.create({ trigger: target, start: "top 50%", end: "bottom 50%", toggleClass: { targets: a, className: "active" } });
  });

  // Pointer effects (fine pointers only)
  if (matchMedia("(pointer:fine)").matches) {
    const dot = $(".cursor"), art = $(".art-card"), heroArt = $(".hero-art");
    const mx = gsap.quickTo(dot, "x", { duration: 0.25 }), my = gsap.quickTo(dot, "y", { duration: 0.25 });
    addEventListener("pointermove", (e) => { gsap.set(dot, { opacity: 1 }); mx(e.clientX); my(e.clientY); });
    $$("a,button").forEach((el) => {
      el.addEventListener("pointerenter", () => gsap.to(dot, { scale: 3, duration: 0.3 }));
      el.addEventListener("pointerleave", () => gsap.to(dot, { scale: 1, duration: 0.3 }));
    });
    const tx = gsap.quickTo(art, "x", { duration: 0.8, ease }), ty = gsap.quickTo(art, "y", { duration: 0.8, ease });
    heroArt.addEventListener("pointermove", (e) => {
      const r = heroArt.getBoundingClientRect();
      tx(((e.clientX - r.left) / r.width - 0.5) * 24); ty(((e.clientY - r.top) / r.height - 0.5) * 24);
    });
    heroArt.addEventListener("pointerleave", () => { tx(0); ty(0); });
  }
})();
