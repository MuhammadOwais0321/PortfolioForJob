/* ==========================================
   MAIN.JS — Portfolio Interactivity & Motion
   ========================================== */

"use strict";

// ==========================================
// DOM ELEMENT REFERENCES
// ==========================================
const DOM = {
  preloader: document.querySelector(".preloader"),
  preloaderPercentage: document.querySelector(".preloader-percentage"),
  preloaderBar: document.querySelector(".preloader-bar"),
  navbar: document.getElementById("navbar"),
  navMenu: document.getElementById("nav-menu"),
  hamburger: document.getElementById("hamburger"),
  navLinks: document.querySelectorAll(".nav-link"),
  themeToggle: document.getElementById("theme-toggle"),
  sections: document.querySelectorAll("section[id]"),
  heroParticles: document.getElementById("hero-particles"),
  roleWords: document.querySelectorAll(".role-word"),
  statNumbers: document.querySelectorAll(".stat-number[data-count]"),
  nameChars: document.querySelectorAll(".name-char"),
  tabBtns: document.querySelectorAll(".tab-btn"),
  tabContents: document.querySelectorAll(".tab-content"),
  filterBtns: document.querySelectorAll(".filter-btn"),
  projectCards: document.querySelectorAll(".project-card"),
  revealElements: document.querySelectorAll(".reveal"),
  spotlightCards: document.querySelectorAll(".spotlight-card"),
};

// ==========================================
// UTILITIES
// ==========================================
const Utils = {
  prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  },

  throttle(fn, limit) {
    let inThrottle;
    return function (...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  },

  debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (e) {
      // Ignore storage errors in restricted contexts
    }
  },

  toggleTheme() {
    const current =
      document.documentElement.getAttribute("data-theme") || "dark";
    this.setTheme(current === "dark" ? "light" : "dark");
  },
};

// ==========================================
// PRELOADER SYSTEM
// ==========================================
const Preloader = {
  init() {
    if (!DOM.preloader || Utils.prefersReducedMotion()) {
      if (DOM.preloader) DOM.preloader.classList.add("hidden");
      document.body.classList.remove("preloader-active");
      Hero.initAfterLoad();
      return;
    }

    let progress = 0;
    const circle = document.querySelector(".preloader-circle");
    const interval = setInterval(() => {
      progress += Math.random() * 22 + 16;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          DOM.preloader.classList.add("hidden");
          document.body.classList.remove("preloader-active");
          Hero.initAfterLoad();
        }, 180);
      }
      if (DOM.preloaderPercentage) {
        DOM.preloaderPercentage.textContent = Math.floor(progress) + "%";
      }
      if (DOM.preloaderBar) {
        DOM.preloaderBar.style.width = progress + "%";
      }
      if (circle) {
        circle.style.strokeDashoffset = 283 - (283 * progress) / 100;
      }
    }, 55);
  },
};

// ==========================================
// HERO SECTION ANIMATIONS
// ==========================================
const Hero = {
  roleIndex: 0,
  roleInterval: null,

  initAfterLoad() {
    this.revealNameChars();
    this.startRoleRotator();
    this.createParticles();
    StatsCounter.checkVisibility();
  },

  revealNameChars() {
    DOM.nameChars.forEach((char, idx) => {
      setTimeout(() => char.classList.add("revealed"), idx * 32);
    });
  },

  startRoleRotator() {
    if (!DOM.roleWords.length) return;
    this.roleInterval = setInterval(() => {
      const current = DOM.roleWords[this.roleIndex];
      current.classList.remove("active");
      current.classList.add("exit");

      this.roleIndex = (this.roleIndex + 1) % DOM.roleWords.length;
      const next = DOM.roleWords[this.roleIndex];
      next.classList.remove("exit");
      next.classList.add("active");

      setTimeout(() => current.classList.remove("exit"), 480);
    }, 2800);
  },

  createParticles() {
    if (!DOM.heroParticles || Utils.prefersReducedMotion()) return;
    const count = window.innerWidth < 768 ? 14 : 26;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      el.className = "hero-particle";
      const size = Math.random() * 3 + 1.5;
      el.style.width = size + "px";
      el.style.height = size + "px";
      el.style.left = Math.random() * 100 + "%";
      el.style.top = Math.random() * 100 + "%";
      el.style.animationDuration = Math.random() * 10 + 10 + "s";
      el.style.animationDelay = Math.random() * 5 + "s";
      fragment.appendChild(el);
    }
    DOM.heroParticles.appendChild(fragment);
  },
};

// ==========================================
// STATS COUNTER
// ==========================================
const StatsCounter = {
  animated: new Set(),

  checkVisibility() {
    DOM.statNumbers.forEach((stat) => {
      if (this.animated.has(stat)) return;
      const rect = stat.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        this.animated.add(stat);
        this.animateCount(stat);
      }
    });
  },

  animateCount(el) {
    const target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    if (Utils.prefersReducedMotion()) {
      el.textContent = target;
      return;
    }
    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.floor(eased * target);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  },
};

// ==========================================
// SPOTLIGHT CARD MOUSE TRACKING
// ==========================================
const SpotlightCards = {
  init() {
    if (
      !DOM.spotlightCards.length ||
      Utils.prefersReducedMotion() ||
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }

    DOM.spotlightCards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", e.clientX - rect.left + "px");
        card.style.setProperty("--mouse-y", e.clientY - rect.top + "px");
      });
    });
  },
};

// ==========================================
// SCROLL REVEAL SYSTEM
// ==========================================
const ScrollReveal = {
  observer: null,

  init() {
    if (!("IntersectionObserver" in window) || Utils.prefersReducedMotion()) {
      DOM.revealElements.forEach((el) => el.classList.add("visible"));
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = entry.target.getAttribute("data-delay");
          if (delay) {
            setTimeout(
              () => entry.target.classList.add("visible"),
              parseInt(delay, 10),
            );
          } else {
            entry.target.classList.add("visible");
          }
          StatsCounter.checkVisibility();
          this.observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" },
    );

    DOM.revealElements.forEach((el) => this.observer.observe(el));
  },

  refresh() {
    if (this.observer) this.observer.disconnect();
    DOM.revealElements = document.querySelectorAll(".reveal");
    this.init();
  },
};

// ==========================================
// NAVIGATION SYSTEM
// ==========================================
const Navigation = {
  isMenuOpen: false,

  init() {
    if (DOM.hamburger) {
      DOM.hamburger.addEventListener("click", () => this.toggleMenu());
    }

    DOM.navLinks.forEach((link) =>
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(
          link.getAttribute("data-section"),
        );
        if (target) {
          window.scrollTo({
            top:
              target.offsetTop -
              (DOM.navbar ? DOM.navbar.offsetHeight : 70) -
              16,
            behavior: "smooth",
          });
        }
        this.closeMenu();
      }),
    );

    if (DOM.themeToggle) {
      DOM.themeToggle.addEventListener("click", () => Utils.toggleTheme());
    }

    const overlay = document.createElement("div");
    overlay.className = "nav-overlay";
    overlay.addEventListener("click", () => this.closeMenu());
    document.body.appendChild(overlay);

    window.addEventListener(
      "scroll",
      Utils.throttle(() => {
        if (DOM.navbar) {
          DOM.navbar.classList.toggle("scrolled", window.scrollY > 40);
        }
        this.highlightSection();
      }, 90),
    );
  },

  highlightSection() {
    const sy = window.scrollY + 120;
    DOM.sections.forEach((sec) => {
      if (sy >= sec.offsetTop && sy < sec.offsetTop + sec.offsetHeight) {
        DOM.navLinks.forEach((l) => {
          l.classList.toggle(
            "active",
            l.getAttribute("data-section") === sec.id,
          );
        });
      }
    });
  },

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
    if (DOM.navMenu) DOM.navMenu.classList.toggle("active", this.isMenuOpen);
    if (DOM.hamburger)
      DOM.hamburger.classList.toggle("active", this.isMenuOpen);
    const ov = document.querySelector(".nav-overlay");
    if (ov) ov.classList.toggle("active", this.isMenuOpen);
    document.body.style.overflow = this.isMenuOpen ? "hidden" : "";
  },

  closeMenu() {
    this.isMenuOpen = false;
    if (DOM.navMenu) DOM.navMenu.classList.remove("active");
    if (DOM.hamburger) DOM.hamburger.classList.remove("active");
    const ov = document.querySelector(".nav-overlay");
    if (ov) ov.classList.remove("active");
    document.body.style.overflow = "";
  },
};

// ==========================================
// ABOUT TABS
// ==========================================
const AboutTabs = {
  init() {
    DOM.tabBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        const tid = btn.getAttribute("data-tab");
        DOM.tabBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        DOM.tabContents.forEach((c) => c.classList.remove("active"));
        const tgt = document.getElementById("tab-" + tid);
        if (tgt) tgt.classList.add("active");
      }),
    );
  },
};

// ==========================================
// PROJECTS FILTER
// ==========================================
const ProjectsFilter = {
  init() {
    DOM.filterBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        const f = btn.getAttribute("data-filter");
        DOM.filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        DOM.projectCards.forEach((card) => {
          const cat = card.getAttribute("data-category") || "";
          const show = f === "all" || cat.includes(f);
          card.classList.toggle("filtered-out", !show);
          if (show) card.classList.add("visible");
        });
      }),
    );
  },
};

// ==========================================
// THEME PERSISTENCE
// ==========================================
const ThemeManager = {
  init() {
    let saved = null;
    try {
      saved = localStorage.getItem("portfolio-theme");
    } catch (e) {
      saved = null;
    }
    Utils.setTheme(saved || "dark");
  },
};

// ==========================================
// PROJECT DUAL-REPO GIT MENU
// ==========================================
const ProjectGitMenus = {
  init() {
    const wrappers = document.querySelectorAll(".project-git-wrapper");
    if (!wrappers.length) return;

    const closeAll = () => {
      wrappers.forEach((wrapper) => {
        wrapper.classList.remove("open");
        const btn = wrapper.querySelector(".project-git-toggle");
        if (btn) btn.setAttribute("aria-expanded", "false");
        const card = wrapper.closest(".project-card");
        if (card) card.classList.remove("menu-open");
      });
    };

    wrappers.forEach((wrapper) => {
      const btn = wrapper.querySelector(".project-git-toggle");
      if (!btn) return;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = wrapper.classList.contains("open");
        closeAll();
        if (!isOpen) {
          wrapper.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
          const card = wrapper.closest(".project-card");
          if (card) card.classList.add("menu-open");
        }
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".project-git-wrapper")) closeAll();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAll();
    });
  },
};

// ==========================================
// INITIALIZATION
// ==========================================
function init() {
  document.body.classList.add("preloader-active");
  ThemeManager.init();
  Navigation.init();
  AboutTabs.init();
  ProjectsFilter.init();
  ProjectGitMenus.init();
  SpotlightCards.init();
  ScrollReveal.init();
  Preloader.init();
}

document.addEventListener("DOMContentLoaded", init);
window.addEventListener(
  "resize",
  Utils.debounce(() => {
    ScrollReveal.refresh();
  }, 250),
);
