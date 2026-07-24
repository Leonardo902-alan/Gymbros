(() => {
  "use strict";

  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const stickyCta = document.getElementById("stickyCta");

  /* --- Menú móvil --- */
  const closeMenu = () => {
    navLinks.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

  /* --- Estado del header y CTA flotante según scroll --- */
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 20);
    stickyCta.classList.toggle("show", y > 700);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* --- Animación de entrada --- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px" }
  );

  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 6, 5) * 70}ms`;
    revealObserver.observe(el);
  });

  /* --- Contadores de las métricas --- */
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = value.toLocaleString("es-ES") + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.6 }
  );
  document.querySelectorAll(".stat-num").forEach((el) => countObserver.observe(el));

  /* --- Cambio entre facturación mensual y anual --- */
  const billingButtons = document.querySelectorAll(".billing-btn");

  const setBilling = (mode) => {
    billingButtons.forEach((btn) => {
      const active = btn.dataset.billing === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    document.querySelectorAll(".plan .amount").forEach((el) => {
      el.textContent = el.dataset[mode];
    });
    document.querySelectorAll(".plan .old-price").forEach((el) => {
      el.textContent = el.dataset[mode];
    });
    document.querySelectorAll(".plan-note").forEach((el) => {
      el.textContent = mode === "monthly" ? el.dataset.noteMonthly : el.dataset.noteYearly;
    });
  };

  billingButtons.forEach((btn) => btn.addEventListener("click", () => setBilling(btn.dataset.billing)));

  /* --- Cuenta atrás de la oferta (se reinicia cada 24 h) --- */
  const countdown = document.getElementById("countdown");
  const pad = (n) => String(n).padStart(2, "0");

  const tickCountdown = () => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    const diff = Math.max(end - now, 0);
    const h = Math.floor(diff / 3.6e6);
    const m = Math.floor((diff % 3.6e6) / 6e4);
    const s = Math.floor((diff % 6e4) / 1000);
    countdown.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
  };
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* --- Solo un bloque de FAQ abierto a la vez --- */
  const faqItems = document.querySelectorAll(".faq details");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => other !== item && (other.open = false));
    });
  });

  /* --- Formulario de captación --- */
  const form = document.getElementById("ctaForm");
  const email = document.getElementById("email");
  const formMsg = document.getElementById("formMsg");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = email.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

    formMsg.classList.toggle("error", !valid);
    email.classList.toggle("error", !valid);

    if (!valid) {
      formMsg.textContent = "Necesitamos un email válido para reservar tu plaza.";
      email.focus();
      return;
    }

    formMsg.textContent = "¡Plaza reservada! Te escribimos a " + value + " con tu pase de 7 días.";
    form.reset();
  });
})();
