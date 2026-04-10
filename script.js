const revealItems = document.querySelectorAll(".reveal");
const navLinks = document.querySelectorAll(".site-nav a");
const sections = Array.from(document.querySelectorAll("main section[id]"));
const progressBar = document.querySelector(".scroll-progress-bar");
const root = document.documentElement;
const tiltCards = document.querySelectorAll(".tilt-card");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

revealItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index * 55, 360)}ms`;
  requestAnimationFrame(() => item.classList.add("is-visible"));
});

const updateScrollProgress = () => {
  if (!progressBar) {
    return;
  }

  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  progressBar.style.width = `${progress}%`;
};

updateScrollProgress();
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);

if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        navLinks.forEach((link) => {
          const match = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("is-active", match);
        });
      });
    },
    {
      threshold: 0.42,
      rootMargin: "-20% 0px -48% 0px",
    }
  );

  sections.forEach((section) => navObserver.observe(section));
}

if (!reduceMotion) {
  let rafId = null;
  let nextX = "50%";
  let nextY = "18%";

  const commitPointerPosition = () => {
    root.style.setProperty("--pointer-x", nextX);
    root.style.setProperty("--pointer-y", nextY);
    rafId = null;
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      nextX = `${(event.clientX / window.innerWidth) * 100}%`;
      nextY = `${(event.clientY / window.innerHeight) * 100}%`;

      if (rafId === null) {
        rafId = window.requestAnimationFrame(commitPointerPosition);
      }
    },
    { passive: true }
  );

  if (canHover) {
    tiltCards.forEach((card) => {
      let tiltFrame = null;
      let rotateX = 0;
      let rotateY = 0;
      let glowX = "50%";
      let glowY = "0%";

      const commitTilt = () => {
        card.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
        card.style.setProperty("--glow-x", glowX);
        card.style.setProperty("--glow-y", glowY);
        tiltFrame = null;
      };

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        rotateX = (0.5 - y) * 6;
        rotateY = (x - 0.5) * 8;
        glowX = `${Math.max(0, Math.min(100, x * 100))}%`;
        glowY = `${Math.max(0, Math.min(100, y * 100))}%`;

        if (tiltFrame === null) {
          tiltFrame = window.requestAnimationFrame(commitTilt);
        }
      });

      card.addEventListener("pointerleave", () => {
        rotateX = 0;
        rotateY = 0;
        glowX = "50%";
        glowY = "0%";

        if (tiltFrame === null) {
          tiltFrame = window.requestAnimationFrame(commitTilt);
        }
      });
    });
  }
}
