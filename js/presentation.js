(() => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const navigation = document.querySelector(".slide-navigation");
  const currentLabel = document.querySelector(".current-slide");
  const totalLabel = document.querySelector(".total-slides");
  const previousButton = document.querySelector(".previous-button");
  const nextButton = document.querySelector(".next-button");
  const fullscreenButton = document.querySelector(".fullscreen-button");
  const keyboardHint = document.querySelector(".keyboard-hint");
  const presentation = document.querySelector(".presentation");
  let activeIndex = 0;

  if (!slides.length || !navigation || !currentLabel || !totalLabel) {
    throw new Error("A apresentação precisa conter slides e controles de navegação.");
  }

  totalLabel.textContent = String(slides.length).padStart(2, "0");

  const dots = slides.map((slide, index) => {
    const dot = document.createElement("button");
    dot.className = "slide-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Ir para o slide ${index + 1}: ${slide.dataset.title}`);
    dot.addEventListener("click", () => showSlide(index));
    navigation.append(dot);
    return dot;
  });

  function showSlide(index, updateAddress = true) {
    activeIndex = Math.max(0, Math.min(index, slides.length - 1));

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    dots.forEach((dot, dotIndex) => {
      if (dotIndex === activeIndex) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    currentLabel.textContent = String(activeIndex + 1).padStart(2, "0");
    previousButton.disabled = activeIndex === 0;
    nextButton.disabled = activeIndex === slides.length - 1;
    presentation.classList.toggle("prototype-active", activeIndex === 4);

    if (updateAddress) {
      history.replaceState(null, "", `#slide-${activeIndex + 1}`);
    }
  }

  function slideFromAddress() {
    const match = window.location.hash.match(/^#slide-(\d+)$/);
    if (match) {
      showSlide(Number(match[1]) - 1, false);
    }
  }

  previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
  nextButton.addEventListener("click", () => showSlide(activeIndex + 1));

  window.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === " " && event.target instanceof HTMLElement && event.target.closest("button, a, input, textarea, select")) return;

    if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      showSlide(activeIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      showSlide(activeIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      showSlide(0);
    } else if (event.key === "End") {
      event.preventDefault();
      showSlide(slides.length - 1);
    } else if (event.key.toLowerCase() === "f") {
      toggleFullscreen();
    }
  });

  window.addEventListener("hashchange", slideFromAddress);

  let touchStartX = 0;
  let touchStartY = 0;
  const stage = document.querySelector(".slide-stage");

  stage.addEventListener("touchstart", (event) => {
    if (event.target.closest(".prototype-frame")) return;
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
  }, { passive: true });

  stage.addEventListener("touchend", (event) => {
    if (event.target.closest(".prototype-frame")) return;
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    const deltaY = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(deltaX) > 65 && Math.abs(deltaX) > Math.abs(deltaY)) {
      showSlide(activeIndex + (deltaX < 0 ? 1 : -1));
    }
  }, { passive: true });

  async function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (!document.documentElement.requestFullscreen) {
        showFullscreenError();
        return;
      }

      try {
        await document.documentElement.requestFullscreen();
      } catch {
        showFullscreenError();
      }
    } else {
      await document.exitFullscreen();
    }
  }

  function showFullscreenError() {
    keyboardHint.textContent = "TELA CHEIA NÃO DISPONÍVEL NESTE NAVEGADOR";
    keyboardHint.removeAttribute("aria-hidden");
  }

  fullscreenButton.addEventListener("click", toggleFullscreen);
  slideFromAddress();
})();
