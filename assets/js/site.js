/* =========================================================
   Interacciones del portafolio
   ========================================================= */

(function () {
  "use strict";

  const doc = document;
  const root = doc.documentElement;

  function onReady(fn) {
    if (doc.readyState === "loading") {
      doc.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  }

  /* ---------------------------------------------------------
     Barra superior: sombra al hacer scroll y menú móvil
     --------------------------------------------------------- */

  function initTopbar() {
    const topbar = doc.querySelector(".topbar");
    if (!topbar) return;

    const toggle = topbar.querySelector(".nav-toggle");
    const nav = topbar.querySelector(".topnav");

    const updateScrolled = () => {
      topbar.classList.toggle("is-scrolled", window.scrollY > 8);
    };

    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });

    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const isOpen = topbar.classList.toggle("nav-open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });

      nav.addEventListener("click", (event) => {
        if (event.target.closest("a")) {
          topbar.classList.remove("nav-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });

      doc.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && topbar.classList.contains("nav-open")) {
          topbar.classList.remove("nav-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.focus();
        }
      });

      doc.addEventListener("click", (event) => {
        if (
          topbar.classList.contains("nav-open") &&
          !topbar.contains(event.target)
        ) {
          topbar.classList.remove("nav-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }
  }

  /* ---------------------------------------------------------
     Animaciones de entrada
     --------------------------------------------------------- */

  function initReveal() {
    const elements = Array.from(doc.querySelectorAll("[data-reveal]"));
    if (!elements.length) return;

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    elements.forEach((element, index) => {
      element.style.transitionDelay = `${Math.min(index * 60, 360)}ms`;
      observer.observe(element);
    });
  }

  /* ---------------------------------------------------------
     Progreso de lectura y botón de volver arriba
     --------------------------------------------------------- */

  /* ---------------------------------------------------------
     Indicador de scroll hacia el siguiente proyecto
     --------------------------------------------------------- */

  /* Fondo ligado al scroll: sin animación automática, con transición suave. */
  function initScrollDrivenBackground() {
    const reduceMotion = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

    if (reduceMotion) return;

    let ticking = false;

    const update = () => {
      const scrollTop = window.scrollY || root.scrollTop || 0;

      // Movimiento ligado al scroll (no normalizado a la altura total): más recorrido; suave por transition.
      const driftX = Math.min(scrollTop * 0.1, 96);
      const driftY = -Math.min(scrollTop * 0.08, 72);
      const driftRotate = Math.min(scrollTop * 0.005, 6);
      const driftScale = 1 + Math.min(scrollTop * 0.0001, 0.1);

      root.style.setProperty("--home-drift-x", driftX.toFixed(2) + "px");
      root.style.setProperty("--home-drift-y", driftY.toFixed(2) + "px");
      root.style.setProperty("--home-drift-rotate", driftRotate.toFixed(3) + "deg");
      root.style.setProperty("--home-drift-scale", driftScale.toFixed(4));

      ticking = false;
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  }

  /* Bloquea el zoom del usuario; la escala base 110% queda fija. */
  function initPreventZoom() {
    window.addEventListener("wheel", (event) => {
      if (event.ctrlKey) event.preventDefault();
    }, { passive: false });

    window.addEventListener("keydown", (event) => {
      const key = event.key;
      if (
        (event.ctrlKey || event.metaKey) &&
        (key === "+" || key === "-" || key === "=" || key === "_" || key === "0" || key === "Add" || key === "Subtract")
      ) {
        event.preventDefault();
      }
    }, { passive: false });

    window.addEventListener("gesturestart", (event) => event.preventDefault(), { passive: false });
    window.addEventListener("gesturechange", (event) => event.preventDefault(), { passive: false });
    window.addEventListener("gestureend", (event) => event.preventDefault(), { passive: false });
  }

  function initScrollHint() {
    const hint = doc.querySelector(".scroll-hint");
    if (!hint) return;

    const section = hint.closest(".section-intro");
    const next = doc.querySelector(".section-alt");
    const reduceMotion = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

    if (next) {
      hint.addEventListener("click", () => {
        next.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      });
    }

    let ticking = false;

    const update = () => {
      const scrollTop = window.scrollY || root.scrollTop || 0;
      const viewport = window.innerHeight || root.clientHeight || 0;
      const sectionTop = section ? section.offsetTop : 0;
      const sectionHeight = section ? section.offsetHeight : viewport;

      // Nudge del icono ligado al scroll.
      const range = Math.max(sectionHeight - viewport * 0.5, 1);
      const progress = Math.min(Math.max((scrollTop - sectionTop) / range, 0), 1);
      hint.style.setProperty("--nudge", (reduceMotion ? 0 : progress * 6).toFixed(2) + "px");

      // Se atenúa al llegar al siguiente proyecto.
      const startFade = sectionTop + sectionHeight - 260;
      const opacity = reduceMotion ? 1 : Math.min(Math.max((startFade - scrollTop) / 180, 0), 1);
      hint.style.opacity = String(opacity);

      ticking = false;
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  }

  function initReadingProgress() {
    const progress = doc.querySelector("#progressBar");
    const backToTop = doc.querySelector("#backToTop");
    const article = doc.querySelector(".research-article");

    if (!progress && !backToTop && !article) return;

    let ticking = false;

    const update = () => {
      const scrollTop = window.scrollY || root.scrollTop;
      const docHeight =
        root.scrollHeight - (window.innerHeight || root.clientHeight);
      const percent = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;

      if (progress) {
        progress.style.width = `${percent}%`;
        progress.parentElement.setAttribute("aria-valuenow", String(Math.round(percent)));
      }

      if (backToTop) {
        backToTop.classList.toggle("is-visible", scrollTop > 620);
      }

      ticking = false;
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    if (backToTop) {
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  /* ---------------------------------------------------------
     Índice lateral plegable
     --------------------------------------------------------- */

  function initSidebarToggle() {
    const layout = doc.querySelector(".research-layout");
    const toggle = doc.querySelector(".sidebar-toggle");
    if (!layout || !toggle) return;

    const label = toggle.querySelector(".sidebar-toggle-text");
    const storageKey = "ar-toc-collapsed";

    const apply = (collapsed) => {
      layout.classList.toggle("is-toc-collapsed", collapsed);
      toggle.setAttribute("aria-expanded", String(!collapsed));
      toggle.setAttribute(
        "aria-label",
        collapsed ? "Mostrar índice lateral" : "Ocultar índice lateral"
      );
      if (label) {
        label.textContent = collapsed ? "Mostrar índice" : "Ocultar índice";
      }
    };

    let stored = null;
    try {
      stored = window.localStorage.getItem(storageKey);
    } catch (error) {
      /* Sin persistencia si el almacenamiento no está disponible. */
    }

    apply(stored === "true");

    toggle.addEventListener("click", () => {
      const collapsed = !layout.classList.contains("is-toc-collapsed");
      apply(collapsed);
      try {
        window.localStorage.setItem(storageKey, String(collapsed));
      } catch (error) {
        /* Sin persistencia si el almacenamiento no está disponible. */
      }
    });
  }

  /* ---------------------------------------------------------
     Índice lateral activo
     --------------------------------------------------------- */

  function initToc() {
    const links = Array.from(doc.querySelectorAll(".toc a[href^='#']"));
    if (!links.length) return;

    const linkById = new Map();
    const targets = [];

    links.forEach((link) => {
      const id = decodeURIComponent(link.getAttribute("href").slice(1));
      const target = doc.getElementById(id);
      if (!target) return;

      if (!linkById.has(id)) {
        linkById.set(id, []);
        targets.push(target);
      }
      linkById.get(id).push(link);
    });

    if (!targets.length) return;

    const setActive = (id) => {
      links.forEach((link) => link.classList.remove("is-active"));
      const activeLinks = linkById.get(id);
      if (activeLinks) {
        activeLinks.forEach((link) => link.classList.add("is-active"));
      }
    };

    if (!("IntersectionObserver" in window)) {
      setActive(targets[0].id);
      return;
    }

    let visible = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.boundingClientRect.top);
          } else {
            visible.delete(entry.target.id);
          }
        });

        if (!visible.size) return;

        const topMost = Array.from(visible.entries()).sort(
          (a, b) => Math.abs(a[1]) - Math.abs(b[1])
        )[0];

        if (topMost) setActive(topMost[0]);
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: [0, 1] }
    );

    targets.forEach((target) => observer.observe(target));

    // Cerrar el índice móvil al pulsar un enlace
    doc.querySelectorAll(".mobile-toc a").forEach((link) => {
      link.addEventListener("click", () => {
        const details = link.closest("details");
        if (details) details.removeAttribute("open");
      });
    });
  }

  /* ---------------------------------------------------------
     Tiempo estimado de lectura
     --------------------------------------------------------- */

  function initReadingTime() {
    const article = doc.querySelector(".research-article");
    const output = doc.querySelector("[data-reading-time]");
    if (!article || !output) return;

    const text = article.innerText || article.textContent || "";
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.round(words / 220));
    output.textContent = `${minutes} min de lectura`;
  }

  /* ---------------------------------------------------------
     Iframe de la app web
     --------------------------------------------------------- */

  function initAppFrame() {
    const frame = doc.querySelector("#appFrame");
    const loader = doc.querySelector("#appLoader");
    const reload = doc.querySelector("#reloadApp");
    const fallback = doc.querySelector(".app-fallback");
    if (!frame || !loader) return;

    const hideLoader = () => {
      loader.classList.add("is-hidden");
      frame.removeAttribute("aria-busy");
      if (fallback) fallback.classList.add("is-hidden");
    };

    frame.setAttribute("aria-busy", "true");
    frame.addEventListener("load", () => window.setTimeout(hideLoader, 450));

    // Si Render está arrancando, el iframe puede tardar. Damos una salida manual.
    window.setTimeout(() => {
      if (!loader.classList.contains("is-hidden")) {
        loader.classList.add("is-slow");
      }
    }, 12000);

    if (reload) {
      reload.addEventListener("click", () => {
        loader.classList.remove("is-hidden", "is-slow");
        frame.setAttribute("aria-busy", "true");
        if (fallback) fallback.classList.remove("is-hidden");
        frame.src = frame.src;
      });
    }
  }

  /* ---------------------------------------------------------
     Fallbacks de los embeds de Flourish
     --------------------------------------------------------- */

  function initFlourishFallbacks() {
    const embeds = Array.from(doc.querySelectorAll(".flourish-embed"));
    const fallbacks = Array.from(doc.querySelectorAll(".flourish-fallback"));

    fallbacks.forEach((fallback) => {
      const src = (fallback.getAttribute("data-for") || "").replace(/^visualisation\//, "");
      const embed = embeds.find(
        (el) => el.getAttribute("data-src") === `visualisation/${src}`
      );
      if (!embed) return;

      const hide = () => fallback.classList.add("is-hidden");
      const show = () => fallback.classList.remove("is-hidden");
      let timer = null;

      const apply = () => {
        if (embed.querySelector("iframe")) {
          window.clearInterval(timer);
          hide();
        }
      };

      timer = window.setInterval(apply, 500);

      window.setTimeout(() => {
        window.clearInterval(timer);
        if (!embed.querySelector("iframe")) show();
      }, 15000);
    });
  }

  /* ---------------------------------------------------------
     Utilidades
     --------------------------------------------------------- */

  function initYear() {
    doc.querySelectorAll("[data-year]").forEach((element) => {
      element.textContent = String(new Date().getFullYear());
    });
  }

  function initExternalLinks() {
    doc.querySelectorAll('a[href^="http"]').forEach((link) => {
      if (link.hostname && link.hostname !== window.location.hostname) {
        if (!link.hasAttribute("target")) link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }
    });
  }

  onReady(() => {
    initTopbar();
    initReveal();
    initScrollDrivenBackground();
    initPreventZoom();
    initScrollHint();
    initReadingProgress();
    initSidebarToggle();
    initToc();
    initReadingTime();
    initAppFrame();
    initFlourishFallbacks();
    initYear();
    initExternalLinks();
  });
})();
