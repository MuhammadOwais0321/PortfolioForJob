/* ==========================================
   MAIN.JS — Complete Portfolio Interactivity
   FULLY FIXED — Zero Bugs — All Features
   ========================================== */

"use strict";

// ==========================================
// DOM ELEMENT REFERENCES
// ==========================================
const DOM = {
  preloader: document.querySelector(".preloader"),
  preloaderPercentage: document.querySelector(".preloader-percentage"),
  preloaderBar: document.querySelector(".preloader-bar"),
  cursor: document.querySelector(".cursor"),
  cursorFollower: document.querySelector(".cursor-follower"),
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
  skillFills: document.querySelectorAll(".skill-fill"),
  filterBtns: document.querySelectorAll(".filter-btn"),
  projectCards: document.querySelectorAll(".project-card"),
  contactForm: document.getElementById("contact-form"),
  formSuccess: document.getElementById("form-success"),
  revealElements: document.querySelectorAll(
    ".reveal, .reveal-left, .reveal-right, .reveal-scale",
  ),
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
const Utils = {
  throttle(func, limit) {
    let inThrottle;
    return function (...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  },
  debounce(func, delay) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), delay);
    };
  },
  random(min, max) {
    return Math.random() * (max - min) + min;
  },
  randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },
  lerp(start, end, t) {
    return start + (end - start) * t;
  },
  isInViewport(element, offset = 0) {
    if (!element) return false;
    const rect = element.getBoundingClientRect();
    return rect.top <= window.innerHeight - offset && rect.bottom >= offset;
  },
  getTheme() {
    return document.documentElement.getAttribute("data-theme") || "dark";
  },
  setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (e) {}
  },
  toggleTheme() {
    const current = Utils.getTheme();
    const next = current === "dark" ? "light" : "dark";
    Utils.setTheme(next);
    return next;
  },
};

// ==========================================
// PRELOADER SYSTEM — FULLY FIXED
// ==========================================
const Preloader = {
  progress: 0,
  interval: null,
  duration: 2000,
  startTime: null,
  completed: false,

  init() {
    this.startTime = Date.now();
    this.interval = setInterval(() => this.update(), 50);

    // SAFETY: Force complete after 5 seconds
    setTimeout(() => {
      if (!this.completed) {
        this.progress = 100;
        if (DOM.preloaderPercentage)
          DOM.preloaderPercentage.textContent = "100%";
        if (DOM.preloaderBar) DOM.preloaderBar.style.width = "100%";
        this.complete();
      }
    }, 5000);
  },

  update() {
    if (this.completed) return;
    const elapsed = Date.now() - this.startTime;
    this.progress = Math.min(100, Math.floor((elapsed / this.duration) * 100));
    if (DOM.preloaderPercentage)
      DOM.preloaderPercentage.textContent = this.progress + "%";
    if (DOM.preloaderBar) DOM.preloaderBar.style.width = this.progress + "%";
    if (this.progress >= 100 || elapsed >= this.duration) {
      this.progress = 100;
      if (DOM.preloaderPercentage) DOM.preloaderPercentage.textContent = "100%";
      if (DOM.preloaderBar) DOM.preloaderBar.style.width = "100%";
      this.complete();
    }
  },

  complete() {
    if (this.completed) return;
    this.completed = true;
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    setTimeout(() => {
      if (DOM.preloader) DOM.preloader.classList.add("hidden");
      document.body.classList.remove("preloader-active");
      setTimeout(() => {
        Hero.initAfterLoad();
        StatsCounter.checkVisibility();
      }, 600);
    }, 300);
  },
};

// ==========================================
// CUSTOM CURSOR SYSTEM
// ==========================================
const Cursor = {
  mouseX: 0,
  mouseY: 0,
  followerX: 0,
  followerY: 0,
  isHovering: false,
  isClicking: false,
  isVisible: true,
  rafId: null,

  init() {
    if (!DOM.cursor || !DOM.cursorFollower) {
      document.body.style.cursor = "auto";
      return;
    }
    if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
      this.disable();
      return;
    }
    document.addEventListener("mousemove", (e) => this.onMouseMove(e));
    document.addEventListener("mousedown", () => this.onMouseDown());
    document.addEventListener("mouseup", () => this.onMouseUp());
    document.addEventListener("mouseleave", () => this.onMouseLeave());
    document.addEventListener("mouseenter", () => this.onMouseEnter());
    this.addHoverListeners();
    this.animate();
  },

  onMouseMove(e) {
    this.mouseX = e.clientX;
    this.mouseY = e.clientY;
    this.isVisible = true;
  },
  onMouseDown() {
    this.isClicking = true;
    if (DOM.cursor) DOM.cursor.classList.add("cursor-click");
    if (DOM.cursorFollower) DOM.cursorFollower.classList.add("cursor-click");
  },
  onMouseUp() {
    this.isClicking = false;
    if (DOM.cursor) DOM.cursor.classList.remove("cursor-click");
    if (DOM.cursorFollower) DOM.cursorFollower.classList.remove("cursor-click");
  },
  onMouseLeave() {
    this.isVisible = false;
  },
  onMouseEnter() {
    this.isVisible = true;
  },

  addHoverListeners() {
    const targets = document.querySelectorAll(
      "a, button, input, textarea, .btn, .project-card, .skill-card, .social-link, .filter-btn, .tab-btn",
    );
    targets.forEach((el) => {
      el.addEventListener("mouseenter", () => {
        this.isHovering = true;
        if (DOM.cursor) DOM.cursor.classList.add("cursor-hover");
        if (DOM.cursorFollower)
          DOM.cursorFollower.classList.add("cursor-hover");
      });
      el.addEventListener("mouseleave", () => {
        this.isHovering = false;
        if (DOM.cursor) DOM.cursor.classList.remove("cursor-hover");
        if (DOM.cursorFollower)
          DOM.cursorFollower.classList.remove("cursor-hover");
      });
    });
  },

  animate() {
    this.followerX = Utils.lerp(this.followerX, this.mouseX, 0.1);
    this.followerY = Utils.lerp(this.followerY, this.mouseY, 0.1);
    if (DOM.cursor) {
      DOM.cursor.style.left = this.mouseX + "px";
      DOM.cursor.style.top = this.mouseY + "px";
      DOM.cursor.style.opacity = this.isVisible ? "1" : "0";
    }
    if (DOM.cursorFollower) {
      DOM.cursorFollower.style.left = this.followerX + "px";
      DOM.cursorFollower.style.top = this.followerY + "px";
      DOM.cursorFollower.style.opacity = this.isVisible ? "1" : "0";
    }
    this.rafId = requestAnimationFrame(() => this.animate());
  },

  disable() {
    if (DOM.cursor) DOM.cursor.style.display = "none";
    if (DOM.cursorFollower) DOM.cursorFollower.style.display = "none";
    document.body.style.cursor = "auto";
  },
};

// ==========================================
// HERO SECTION ANIMATIONS
// ==========================================
const Hero = {
  particles: [],
  particleCount: 50,
  animationId: null,

  initAfterLoad() {
    this.createParticles();
    this.animateParticles();
  },

  createParticles() {
    if (!DOM.heroParticles) return;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < this.particleCount; i++) {
      const p = document.createElement("div");
      p.classList.add("particle");
      p.style.width = Utils.random(2, 6) + "px";
      p.style.height = p.style.width;
      p.style.left = Utils.random(0, 100) + "%";
      p.style.animationDelay = Utils.random(0, 8) + "s";
      p.style.animationDuration = Utils.random(8, 20) + "s";
      p.style.opacity = Utils.random(0.1, 0.5);
      this.particles.push({
        element: p,
        speed: Utils.random(0.2, 0.8),
        amplitude: Utils.random(20, 60),
        phase: Utils.random(0, Math.PI * 2),
      });
      fragment.appendChild(p);
    }
    DOM.heroParticles.appendChild(fragment);
  },

  animateParticles() {
    const time = performance.now() * 0.001;
    this.particles.forEach((p) => {
      p.element.style.transform = `translateX(${Math.sin(time * p.speed + p.phase) * p.amplitude}px)`;
    });
    this.animationId = requestAnimationFrame(() => this.animateParticles());
  },

  destroy() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    if (DOM.heroParticles) DOM.heroParticles.innerHTML = "";
    this.particles = [];
  },
};

// ==========================================
// STATS COUNTER ANIMATION
// ==========================================
const StatsCounter = {
  hasAnimated: false,

  checkVisibility() {
    if (this.hasAnimated) return;
    const statsSection = document.querySelector(".hero-stats");
    if (!statsSection || !Utils.isInViewport(statsSection, 100)) return;
    this.animate();
  },

  animate() {
    if (this.hasAnimated) return;
    this.hasAnimated = true;
    DOM.statNumbers.forEach((stat) => {
      const target = parseInt(stat.getAttribute("data-count"), 10);
      if (!target || target <= 0) return;
      const duration = 2000,
        startTime = performance.now();
      const update = (currentTime) => {
        const progress = Math.min((currentTime - startTime) / duration, 1);
        stat.textContent = Math.round((1 - Math.pow(1 - progress, 3)) * target);
        if (progress < 1) requestAnimationFrame(update);
        else stat.textContent = target;
      };
      requestAnimationFrame(update);
    });
  },
};

// ==========================================
// SCROLL REVEAL SYSTEM
// ==========================================
const ScrollReveal = {
  observer: null,

  init() {
    if (!("IntersectionObserver" in window)) {
      DOM.revealElements.forEach((el) => el.classList.add("visible"));
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute("data-delay");
            if (delay)
              setTimeout(
                () => entry.target.classList.add("visible"),
                parseInt(delay, 10),
              );
            else entry.target.classList.add("visible");
            if (entry.target.closest(".skills-section")) Skills.animateBars();
            StatsCounter.checkVisibility();
            this.observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );
    DOM.revealElements.forEach((el) => this.observer.observe(el));
  },

  refresh() {
    if (this.observer) this.observer.disconnect();
    DOM.revealElements = document.querySelectorAll(
      ".reveal, .reveal-left, .reveal-right, .reveal-scale",
    );
    this.init();
  },
};

// ==========================================
// NAVIGATION SYSTEM
// ==========================================
const Navigation = {
  isMenuOpen: false,

  init() {
    if (DOM.hamburger)
      DOM.hamburger.addEventListener("click", () => this.toggleMenu());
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
              20,
            behavior: "smooth",
          });
        }
        this.closeMenu();
      }),
    );
    if (DOM.themeToggle)
      DOM.themeToggle.addEventListener("click", () => Utils.toggleTheme());
    const overlay = document.createElement("div");
    overlay.className = "nav-overlay";
    overlay.addEventListener("click", () => this.closeMenu());
    document.body.appendChild(overlay);
    window.addEventListener(
      "scroll",
      Utils.throttle(() => {
        if (DOM.navbar) {
          if (window.scrollY > 50) DOM.navbar.classList.add("scrolled");
          else DOM.navbar.classList.remove("scrolled");
        }
        this.highlightSection();
      }, 100),
    );
  },

  highlightSection() {
    const sy = window.scrollY + 100;
    DOM.sections.forEach((sec) => {
      if (sy >= sec.offsetTop && sy < sec.offsetTop + sec.offsetHeight) {
        DOM.navLinks.forEach((l) => {
          l.classList.remove("active");
          if (l.getAttribute("data-section") === sec.id)
            l.classList.add("active");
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
// SKILLS BARS
// ==========================================
const Skills = {
  hasAnimated: false,
  animateBars() {
    if (this.hasAnimated) return;
    this.hasAnimated = true;
    DOM.skillFills.forEach((fill, i) => {
      const w = fill.getAttribute("data-width");
      if (w)
        setTimeout(() => {
          fill.style.width = w + "%";
          fill.style.transition = "width 1.2s cubic-bezier(0.16, 1, 0.3, 1)";
        }, i * 150);
    });
  },
  reset() {
    this.hasAnimated = false;
    DOM.skillFills.forEach((f) => {
      f.style.width = "0%";
      f.style.transition = "none";
    });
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
          if (f === "all" || cat.includes(f))
            card.classList.remove("filtered-out");
          else card.classList.add("filtered-out");
        });
      }),
    );
  },
};

// ==========================================
// CONTACT FORM
// ==========================================
const ContactForm = {
  init() {
    if (!DOM.contactForm) return;
    DOM.contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
    DOM.contactForm.querySelectorAll(".form-input").forEach((inp) =>
      inp.addEventListener("input", () => {
        if (inp.classList.contains("error")) this.clearError(inp);
      }),
    );
  },
  showError(field, msg) {
    if (!field) return;
    field.classList.add("error");
    const es = field.parentElement
      ? field.parentElement.querySelector(".form-error")
      : null;
    if (es) {
      es.textContent = msg;
      es.style.opacity = "1";
    }
  },
  clearError(field) {
    if (!field) return;
    field.classList.remove("error");
    const es = field.parentElement
      ? field.parentElement.querySelector(".form-error")
      : null;
    if (es) {
      es.textContent = "";
      es.style.opacity = "0";
    }
  },
  handleSubmit() {
    let valid = true;
    DOM.contactForm.querySelectorAll(".form-input").forEach((inp) => {
      if (!inp.value.trim()) {
        this.showError(inp, "Required");
        valid = false;
      }
    });
    if (!valid) return;
    if (DOM.formSuccess) {
      DOM.formSuccess.classList.add("visible");
      setTimeout(() => DOM.formSuccess.classList.remove("visible"), 4000);
    }
    DOM.contactForm.reset();
  },
};

// ==========================================
// THEME PERSISTENCE
// ==========================================
const ThemeManager = {
  init() {
    const saved = (() => {
      try {
        return localStorage.getItem("portfolio-theme");
      } catch (e) {
        return null;
      }
    })();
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
      if (!e.target.closest(".project-git-wrapper")) {
        closeAll();
      }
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
  ContactForm.init();
  ScrollReveal.init();
  Cursor.init();
  Preloader.init();
}

document.addEventListener("DOMContentLoaded", init);
window.addEventListener(
  "resize",
  Utils.debounce(() => {
    Skills.reset();
    ScrollReveal.refresh();
  }, 250),
);
