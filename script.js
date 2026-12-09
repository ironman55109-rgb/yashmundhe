const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.textContent = isOpen ? "×" : "☰";
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "☰";
  });
});

// Reveal elements as they enter the viewport, with a subtle stagger.
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const siblings = [...entry.target.parentElement.children];
      const index = siblings.indexOf(entry.target);
      entry.target.style.transitionDelay = `${Math.min(index * 90, 360)}ms`;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal, .skill-grid article, .timeline article, .extra-grid article, .empty-project").forEach((element) => {
  if (!element.classList.contains("reveal")) element.classList.add("reveal");
  observer.observe(element);
});

// Gentle pointer movement on the hero artwork (disabled on touch devices).
const heroArt = document.querySelector(".hero-art");
const artCard = document.querySelector(".art-card");
if (heroArt && artCard && window.matchMedia("(pointer:fine)").matches) {
  heroArt.addEventListener("pointermove", (event) => {
    const rect = heroArt.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    artCard.style.transform = `translate(${x * 10}px, ${y * 10}px) rotate(${4 + x * 2}deg)`;
  });
  heroArt.addEventListener("pointerleave", () => {
    artCard.style.transform = "";
  });
}
