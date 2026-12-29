const header = document.querySelector("#siteHeader");
if (header) {
  window.addEventListener("scroll", () => {
    header.classList.toggle("shrink", window.scrollY > 40);
  }, { passive: true });
}

const menuButton = document.querySelector("#menuBtn");
const mainNavigation = document.querySelector("#mainNav");

if (menuButton && mainNavigation) {
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menu");
    menuButton.textContent = "☰";
    mainNavigation.classList.remove("open");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
    menuButton.textContent = isOpen ? "☰" : "×";
    mainNavigation.classList.toggle("open", !isOpen);
  });

  mainNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      menuButton.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) closeMenu();
  });
}

const requestType = document.querySelector("#request-type");
const visitPreferenceField = document.querySelector("#visit-preference-field");
const visitPreference = document.querySelector("#visit-preference");

if (requestType && visitPreferenceField && visitPreference) {
  const updateVisitPreference = () => {
    const isVisit = requestType.value === "Visita técnica";
    visitPreferenceField.hidden = !isVisit;
    if (!isVisit) visitPreference.value = "";
  };

  requestType.addEventListener("change", updateVisitPreference);
  updateVisitPreference();
}

const serviceSelect = document.querySelector("#service-select");
if (serviceSelect) {
  document.querySelectorAll(".service-quote[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      serviceSelect.value = link.dataset.service;
    });
  });
}

const cepInput = document.querySelector("#customer-cep");
const cepSearchButton = document.querySelector("#cep-search");
const cepFeedback = document.querySelector("#cep-feedback");
const customerStreet = document.querySelector("#customer-street");
const customerArea = document.querySelector("#customer-area");

if (cepInput && cepSearchButton && cepFeedback && customerStreet && customerArea) {
  let resolvedCep = "";

  const updateCepFeedback = (message, state = "") => {
    cepFeedback.textContent = message;
    cepFeedback.dataset.state = state;
  };

  cepInput.addEventListener("input", () => {
    const digits = cepInput.value.replace(/\D/g, "").slice(0, 8);
    cepInput.value = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
    if (resolvedCep && digits !== resolvedCep) {
      customerStreet.value = "";
      customerArea.value = "";
      resolvedCep = "";
    }
    updateCepFeedback("");
  });

  cepSearchButton.addEventListener("click", async () => {
    const cep = cepInput.value.replace(/\D/g, "");
    if (cep.length !== 8) {
      updateCepFeedback("Digite um CEP válido com 8 números.", "error");
      cepInput.focus();
      return;
    }

    cepSearchButton.disabled = true;
    cepSearchButton.textContent = "Buscando...";
    updateCepFeedback("Consultando o endereço...");

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      if (!response.ok) throw new Error(`ViaCEP respondeu com status ${response.status}.`);

      const address = await response.json();
      if (address.erro) {
        updateCepFeedback("CEP não encontrado. Confira o número ou preencha o endereço manualmente.", "error");
        return;
      }

      const cityAndState = [address.localidade, address.uf].filter(Boolean).join(" - ");
      customerStreet.value = address.logradouro || "";
      customerArea.value = [address.bairro, cityAndState].filter(Boolean).join(", ");
      resolvedCep = cep;
      updateCepFeedback("Endereço preenchido. Confira e ajuste, se necessário.", "success");
    } catch {
      updateCepFeedback("Não foi possível consultar o CEP. Verifique sua conexão ou preencha o endereço manualmente.", "error");
    } finally {
      cepSearchButton.disabled = false;
      cepSearchButton.textContent = "Buscar CEP";
    }
  });
}

const portfolioFilters = document.querySelectorAll(".portfolio-filters [data-filter]");
const portfolioItems = document.querySelectorAll(".portfolio-item[data-category]");

portfolioFilters.forEach((filterButton) => {
  filterButton.addEventListener("click", () => {
    const selectedFilter = filterButton.dataset.filter;

    portfolioFilters.forEach((button) => {
      const isActive = button === filterButton;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    portfolioItems.forEach((item) => {
      item.hidden = selectedFilter !== "all" && item.dataset.category !== selectedFilter;
    });
  });
});

const budgetForm = document.querySelector("#budget-form");
const formFeedback = document.querySelector("#form-feedback");

if (budgetForm && formFeedback) {
  budgetForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(budgetForm);
    const request = [
      "Olá! Gostaria de falar com a GSUS Eletricista.",
      `Solicitação: ${formData.get("requestType")}`,
      `Serviço: ${formData.get("service")}`,
      `Nome: ${formData.get("name")}`,
      `Bairro, cidade e UF: ${formData.get("area")}`,
      `Descrição: ${formData.get("description")}`,
    ];
    const cep = formData.get("cep");
    const street = formData.get("street");
    if (cep) request.splice(4, 0, `CEP: ${cep}`);
    if (street) request.splice(cep ? 5 : 4, 0, `Rua / avenida: ${street}`);
    const preferredTime = formData.get("visitPreference");
    if (preferredTime) request.push(`Preferência para visita: ${preferredTime}`);

    const message = encodeURIComponent(request.join("\n"));
    const whatsappUrl = `https://wa.me/5511920141911?text=${message}`;
    const whatsappWindow = window.open(whatsappUrl, "_blank");

    if (whatsappWindow) {
      whatsappWindow.opener = null;
      formFeedback.textContent = "WhatsApp aberto em uma nova aba. Revise os dados e envie a mensagem.";
      return;
    }

    formFeedback.textContent = "O navegador bloqueou a nova aba. ";
    const fallbackLink = document.createElement("a");
    fallbackLink.href = whatsappUrl;
    fallbackLink.target = "_blank";
    fallbackLink.rel = "noopener noreferrer";
    fallbackLink.textContent = "Clique aqui para abrir o WhatsApp com os dados.";
    formFeedback.append(fallbackLink);
  });
}

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

const reviewCarousel = document.querySelector(".google-review-carousel");
if (reviewCarousel) {
  const slides = Array.from(reviewCarousel.querySelectorAll(".google-review-slide"));
  const dots = Array.from(reviewCarousel.querySelectorAll(".google-review-dots button"));
  const previousButton = reviewCarousel.querySelector(".google-review-prev");
  const nextButton = reviewCarousel.querySelector(".google-review-next");
  let activeReview = 0;
  let reviewTimer;

  const showReview = (index) => {
    if (!slides.length) return;
    activeReview = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== activeReview;
    });
    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeReview;
      dot.classList.toggle("active", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  };

  const startReviewTimer = () => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.clearInterval(reviewTimer);
    reviewTimer = window.setInterval(() => showReview(activeReview + 1), 6000);
  };

  previousButton?.addEventListener("click", () => {
    showReview(activeReview - 1);
    startReviewTimer();
  });
  nextButton?.addEventListener("click", () => {
    showReview(activeReview + 1);
    startReviewTimer();
  });
  dots.forEach((dot, dotIndex) => dot.addEventListener("click", () => {
    showReview(dotIndex);
    startReviewTimer();
  }));

  if (slides.length < 2) {
    reviewCarousel.querySelector(".google-review-controls")?.setAttribute("hidden", "");
  }
  showReview(0);
  startReviewTimer();
}

const revealElements = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const heroVideo = document.querySelector("#hero-video");

if (heroVideo) {
  heroVideo.muted = true;
  if (prefersReducedMotion) heroVideo.pause();
}

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((element) => element.classList.add("in"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealElements.forEach((element) => revealObserver.observe(element));
}
