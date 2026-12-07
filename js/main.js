/* ==========================================================================
   Glow Bella — Clínica Estética
   Comportamentos da interface (JavaScript puro, sem bibliotecas)
   ========================================================================== */

/* Número do WhatsApp da clínica (DDI + DDD + número, só dígitos) */
const WHATSAPP_NUMBER = "5551994123613";

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  initMenu();
  initHeaderOnScroll();
  initPageTransitions();
  initReveal();
  initCounters();
  initTreatmentFilter();
  initGallery();
  initCarousel();
  initFaqSearch();
  initContactForm();
  initNewsletter();
  initFooterYear();
});

/* --- Menu mobile -------------------------------------------------------- */
function initMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("main-nav");
  const overlay = document.querySelector(".nav-overlay");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (overlay) overlay.classList.toggle("is-shown", open);
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  if (overlay) overlay.addEventListener("click", () => setOpen(false));

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });

  window.matchMedia("(min-width: 1201px)").addEventListener("change", (mq) => {
    if (mq.matches) setOpen(false);
  });
}

/* --- Cabeçalho: transparente no topo, branco ao rolar, some ao descer ---- */
function initHeaderOnScroll() {
  const header = document.querySelector(".site-header");
  const toTop = document.querySelector(".to-top");
  const progress = document.querySelector(".scroll-progress");
  let lastY = window.scrollY;

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const menuOpen = document.body.classList.contains("menu-open");

    if (header) {
      header.classList.toggle("is-scrolled", y > 60);
      header.classList.toggle("is-hidden", !menuOpen && y > lastY && y > 400);
    }
    if (toTop) toTop.classList.toggle("is-shown", y > 600);
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    lastY = y;
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

/* --- Transição suave entre as páginas do site --------------------------- */
function initPageTransitions() {
  const curtain = document.querySelector(".page-transition");
  if (!curtain) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Ao voltar pelo botão "voltar" do navegador, a cortina não pode ficar fechada */
  window.addEventListener("pageshow", () => curtain.classList.remove("is-leaving"));

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || reduceMotion) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    const url = new URL(link.href, window.location.href);
    const samePage = url.pathname === window.location.pathname && url.hash;
    if (url.origin !== window.location.origin || samePage) return;

    event.preventDefault();
    curtain.classList.add("is-leaving");
    setTimeout(() => {
      window.location.href = url.href;
    }, 450);
  });
}

/* --- Animação de entrada dos elementos ao aparecerem na tela ------------ */
function initReveal() {
  const items = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  items.forEach((el) => observer.observe(el));
}

/* --- Contadores animados (ex.: 5000+ clientes) -------------------------- */
function initCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const animate = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const duration = 1800;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString("pt-BR") + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((el) => observer.observe(el));
}

/* --- Filtro genérico por categoria (tratamentos e galeria) -------------- */
function setupFilter(buttons, items, onChange) {
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));

      let visible = 0;
      items.forEach((item) => {
        const show = filter === "todos" || item.dataset.category === filter;
        item.hidden = !show;
        if (show) visible += 1;
      });

      if (onChange) onChange(visible);
    });
  });
}

function initTreatmentFilter() {
  const buttons = document.querySelectorAll("[data-treatment-filters] .chip");
  const items = document.querySelectorAll(".treatment-group");
  const empty = document.querySelector(".empty-state");
  const status = document.getElementById("filter-status");
  if (!buttons.length) return;

  setupFilter(buttons, items, (visible) => {
    if (empty) empty.hidden = visible > 0;
    if (status) status.textContent = visible + " categoria(s) exibida(s).";
  });

  /* Abre já filtrado quando vem de um link como tratamentos.html#facial */
  const hash = window.location.hash.replace("#", "");
  const fromHash = document.querySelector('[data-treatment-filters] [data-filter="' + hash + '"]');
  if (fromHash) fromHash.click();
}

/* --- Galeria: filtro + lightbox com teclado ----------------------------- */
function initGallery() {
  const buttons = document.querySelectorAll("[data-gallery-filters] .chip");
  const items = Array.from(document.querySelectorAll(".gallery li"));
  const dialog = document.getElementById("lightbox");
  if (!items.length || !dialog) return;

  setupFilter(buttons, items);

  const img = dialog.querySelector("img");
  const caption = dialog.querySelector(".lightbox-caption");
  const counter = dialog.querySelector(".lightbox-counter");
  let current = 0;

  const visibleItems = () => items.filter((item) => !item.hidden);

  const show = (index) => {
    const list = visibleItems();
    current = (index + list.length) % list.length;
    const button = list[current].querySelector(".gallery-item");
    img.src = button.dataset.full;
    img.alt = button.querySelector("img").alt;
    caption.textContent = button.dataset.caption;
    counter.textContent = current + 1 + " / " + list.length;
  };

  items.forEach((item) => {
    item.querySelector(".gallery-item").addEventListener("click", () => {
      show(visibleItems().indexOf(item));
      dialog.showModal();
    });
  });

  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".lightbox-prev").addEventListener("click", () => show(current - 1));
  dialog.querySelector(".lightbox-next").addEventListener("click", () => show(current + 1));

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  /* Fecha ao clicar fora da imagem */
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* --- Carrossel de depoimentos ------------------------------------------- */
function initCarousel() {
  document.querySelectorAll(".carousel").forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    const prev = carousel.querySelector("[data-carousel-prev]");
    const next = carousel.querySelector("[data-carousel-next]");
    if (!track || !prev || !next) return;

    const stepSize = () => {
      const card = track.querySelector("li");
      return card ? card.getBoundingClientRect().width + 24 : track.clientWidth;
    };

    prev.addEventListener("click", () => {
      track.scrollBy({ left: -stepSize(), behavior: "smooth" });
    });

    next.addEventListener("click", () => {
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 10;
      if (atEnd) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: stepSize(), behavior: "smooth" });
      }
    });
  });
}

/* --- Busca nas perguntas frequentes ------------------------------------- */
function initFaqSearch() {
  const input = document.getElementById("faq-busca");
  if (!input) return;

  const groups = document.querySelectorAll(".faq-group");
  const empty = document.querySelector(".faq-empty");

  const normalize = (text) =>
    text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  input.addEventListener("input", () => {
    const term = normalize(input.value.trim());
    let total = 0;

    groups.forEach((group) => {
      let groupCount = 0;
      group.querySelectorAll(".faq-item").forEach((item) => {
        const match = term === "" || normalize(item.textContent).includes(term);
        item.hidden = !match;
        item.open = term !== "" && match;
        if (match) groupCount += 1;
      });
      group.hidden = groupCount === 0;
      total += groupCount;
    });

    if (empty) empty.hidden = total > 0;
  });
}

/* --- Formulário de contato: validação + envio pelo WhatsApp ------------- */
function initContactForm() {
  const form = document.getElementById("form-contato");
  if (!form) return;

  form.noValidate = true;
  const phone = form.querySelector("#telefone");
  const date = form.querySelector("#data");
  const select = form.querySelector("#tratamento");
  const success = document.querySelector(".form-success");

  /* Data mínima = hoje */
  if (date) {
    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    date.min = today.toISOString().split("T")[0];
  }

  /* Pré-seleciona o tratamento vindo de outra página (?tratamento=...) */
  const params = new URLSearchParams(window.location.search);
  const wanted = params.get("tratamento");
  if (wanted && select) {
    const option = Array.from(select.options).find((opt) => opt.value === wanted);
    if (option) select.value = wanted;
  }

  /* Máscara de telefone: (51) 99999-9999 */
  if (phone) {
    phone.addEventListener("input", () => {
      const digits = phone.value.replace(/\D/g, "").slice(0, 11);
      let masked = digits;
      if (digits.length > 2) masked = "(" + digits.slice(0, 2) + ") " + digits.slice(2);
      if (digits.length > 7) {
        const split = digits.length === 11 ? 7 : 6;
        masked = "(" + digits.slice(0, 2) + ") " + digits.slice(2, split) + "-" + digits.slice(split);
      }
      phone.value = masked;
    });
  }

  const rules = {
    nome: (v) => (v.trim().length >= 3 ? "" : "Informe seu nome completo."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Digite um e-mail válido."),
    telefone: (v) => (v.replace(/\D/g, "").length >= 10 ? "" : "Informe um telefone com DDD."),
    tratamento: (v) => (v ? "" : "Escolha um tratamento."),
    mensagem: (v) => (v.trim().length >= 10 ? "" : "Conte um pouco mais (mínimo 10 caracteres)."),
    consentimento: (v, el) => (el.checked ? "" : "É preciso aceitar para continuarmos.")
  };

  const validateField = (el) => {
    const rule = rules[el.name];
    if (!rule) return true;
    const message = rule(el.value, el);
    const field = el.closest(".field") || el.closest(".checkbox");
    const error = document.getElementById("erro-" + el.name);
    if (field) field.classList.toggle("has-error", Boolean(message));
    if (error) error.textContent = message;
    el.setAttribute("aria-invalid", String(Boolean(message)));
    return !message;
  };

  form.querySelectorAll("input, select, textarea").forEach((el) => {
    el.addEventListener("blur", () => validateField(el));
    el.addEventListener("change", () => validateField(el));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = Array.from(form.querySelectorAll("[name]")).filter((el) => rules[el.name]);
    const results = fields.map(validateField);
    const firstInvalid = fields[results.indexOf(false)];

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    const treatmentText = select.options[select.selectedIndex].text;
    const lines = [
      "Olá, Glow Bella! Gostaria de agendar uma avaliação.",
      "",
      "*Nome:* " + data.get("nome"),
      "*E-mail:* " + data.get("email"),
      "*Telefone:* " + data.get("telefone"),
      "*Tratamento:* " + treatmentText,
      "*Data preferida:* " + (data.get("data") ? formatDate(data.get("data")) : "a combinar"),
      "*Período:* " + (data.get("periodo") || "qualquer"),
      "*Mensagem:* " + data.get("mensagem")
    ];

    const url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
    window.open(url, "_blank", "noopener");

    if (success) {
      success.querySelector("[data-success-name]").textContent = String(data.get("nome")).split(" ")[0];
      success.classList.add("is-shown");
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    form.reset();
    form.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
  });
}

function formatDate(iso) {
  const [year, month, day] = iso.split("-");
  return day + "/" + month + "/" + year;
}

/* --- Newsletter do blog ------------------------------------------------- */
function initNewsletter() {
  const form = document.getElementById("form-newsletter");
  if (!form) return;

  form.noValidate = true;
  const input = form.querySelector("input[type='email']");
  const feedback = form.querySelector(".form-feedback");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
    feedback.textContent = ok
      ? "Inscrição feita! Em breve você recebe nossas dicas. ✨"
      : "Digite um e-mail válido.";
    if (ok) form.reset();
  });
}

/* --- Ano atual no rodapé ------------------------------------------------ */
function initFooterYear() {
  const year = document.getElementById("ano");
  if (year) year.textContent = new Date().getFullYear();
}
