/* Version 05 interactions — progressively enhanced and reduced-motion aware. */
(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;

  // Navigation and reading progress.
  const navButton = $(".nav-toggle"), nav = $(".nav-links");
  if (navButton && nav) {
    navButton.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      navButton.setAttribute("aria-expanded", String(open));
      navButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
    $$("a", nav).forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      navButton.setAttribute("aria-expanded", "false");
    }));
  }
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
  const progress = $(".reading-progress");
  let progressQueued = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0) + ")";
    progressQueued = false;
  };
  addEventListener("scroll", () => {
    if (!progressQueued) { progressQueued = true; requestAnimationFrame(updateProgress); }
  }, {passive:true});
  addEventListener("resize", updateProgress);
  updateProgress();

  // Editorial entrance reveals: each section settles once, with no looping motion.
  const revealItems = $$(".case, .research-card, .aircraft-list article, .metric, .about-main, .detail-group, .sequence-panel, .contact-inner");
  if (!reduce && "IntersectionObserver" in window) {
    revealItems.forEach((item, i) => {
      item.classList.add("v5-reveal");
      item.style.transitionDelay = (i % 4) * 55 + "ms";
    });
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:0.12, rootMargin:"0px 0px -36px 0px"});
    revealItems.forEach(item => revealObserver.observe(item));
  }

  // Hero slideshow. Pauses while hovered/focused and respects reduced-motion preferences.
  const heroImg = $("[data-hero-image]");
  const heroPhoto = $(".hero-photo");
  const slideButtons = $$("[data-hero-slide]");
  const heroKicker = $("[data-hero-kicker]");
  const heroCaption = $("[data-hero-caption]");
  let activeSlide = 0, slideTimer = 0, slidePaused = false;
  const showSlide = index => {
    if (!heroImg || !slideButtons.length) return;
    activeSlide = (index + slideButtons.length) % slideButtons.length;
    const button = slideButtons[activeSlide];
    const nextSrc = button.dataset.src;
    slideButtons.forEach((b, i) => {
      const active = i === activeSlide;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    if (heroKicker) heroKicker.textContent = button.dataset.kicker || "ENGINEERING PORTFOLIO";
    if (heroCaption) heroCaption.textContent = button.dataset.caption || "";
    if (heroImg.getAttribute("src") !== nextSrc) {
      heroImg.classList.add("is-changing");
      const next = new Image();
      next.onload = () => {
        heroImg.src = nextSrc;
        heroImg.alt = button.dataset.alt || "";
        heroImg.classList.remove("is-changing");
      };
      next.onerror = () => heroImg.classList.remove("is-changing");
      next.src = nextSrc;
    } else {
      heroImg.alt = button.dataset.alt || "";
      heroImg.classList.remove("is-changing");
    }
    if (heroPhoto) heroPhoto.classList.toggle("is-diagram", nextSrc.endsWith(".svg"));
  };
  const pauseSlides = () => {
    slidePaused = true;
    if (slideTimer) clearInterval(slideTimer);
    slideTimer = 0;
  };
  const resumeSlides = () => {
    if (reduce || document.hidden || slideButtons.length < 2) return;
    slidePaused = false;
    if (!slideTimer) slideTimer = setInterval(() => {
      if (!slidePaused) showSlide(activeSlide + 1);
    }, 7600);
  };
  slideButtons.forEach((button, index) => button.addEventListener("click", () => {
    showSlide(index);
    pauseSlides();
  }));
  if (heroPhoto) {
    heroPhoto.addEventListener("mouseenter", pauseSlides);
    heroPhoto.addEventListener("mouseleave", resumeSlides);
    heroPhoto.addEventListener("focusin", pauseSlides);
    heroPhoto.addEventListener("focusout", resumeSlides);
  }
  document.addEventListener("visibilitychange", () => document.hidden ? pauseSlides() : resumeSlides());
  if (slideButtons.length) showSlide(0);
  resumeSlides();

  // Scroll-driven image takeovers: controlled scale, inset and copy reveal.
  const cinematicSections = $$("[data-cinematic]");
  let takeoverQueued = false;
  const updateTakeovers = () => {
    cinematicSections.forEach(section => {
      const stage = $(".cinematic-stage", section);
      if (!stage) return;
      const rect = section.getBoundingClientRect();
      const span = Math.max(1, section.offsetHeight - innerHeight);
      const p = reduce ? 1 : Math.max(0, Math.min(1, -rect.top / span));
      const reveal = Math.max(0, Math.min(1, (p - .18) / .42));
      stage.style.setProperty("--takeover-scale", (1.16 - .16 * p).toFixed(3));
      stage.style.setProperty("--takeover-inset", (18 * (1 - p)).toFixed(1) + "%");
      stage.style.setProperty("--takeover-copy", reveal.toFixed(3));
      stage.style.setProperty("--takeover-copy-y", (30 * (1 - reveal)).toFixed(1) + "px");
    });
    takeoverQueued = false;
  };
  const requestTakeovers = () => {
    if (!takeoverQueued) { takeoverQueued = true; requestAnimationFrame(updateTakeovers); }
  };
  if (!reduce && cinematicSections.length) {
    addEventListener("scroll", requestTakeovers, {passive:true});
    addEventListener("resize", requestTakeovers);
    updateTakeovers();
  } else {
    cinematicSections.forEach(section => {
      const stage = $(".cinematic-stage", section);
      if (stage) {
        stage.style.setProperty("--takeover-scale","1");
        stage.style.setProperty("--takeover-inset","0%");
        stage.style.setProperty("--takeover-copy","1");
        stage.style.setProperty("--takeover-copy-y","0px");
      }
    });
  }

  // VAYU takeover expansion.
  const fieldStory = $(".flightline-story");
  if (fieldStory && !reduce) {
    let queued = false;
    const update = () => {
      const stage = $(".flightline-sticky", fieldStory);
      const rect = fieldStory.getBoundingClientRect();
      const span = Math.max(1, fieldStory.offsetHeight - innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / span));
      const reveal = Math.max(0, Math.min(1, (p - .15) / .38));
      if (stage) {
        stage.style.setProperty("--story-scale",(1.13 - .13 * p).toFixed(3));
        stage.style.setProperty("--story-copy-opacity",reveal.toFixed(3));
        stage.style.setProperty("--story-copy-y",(24 * (1 - reveal)).toFixed(1) + "px");
      }
      queued = false;
    };
    const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener("scroll",request,{passive:true}); addEventListener("resize",request); update();
  } else if (fieldStory) {
    const stage = $(".flightline-sticky", fieldStory);
    if (stage) stage.style.setProperty("--story-copy-opacity","1");
  }

  // Gentle parallax on selected image layers only; movement is capped.
  const parallaxItems = $$("[data-parallax]").filter(el => !el.closest(".flightline-story"));
  if (!reduce && parallaxItems.length) {
    let queued = false;
    const update = () => {
      parallaxItems.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > innerHeight + 50) return;
        const factor = Number(el.dataset.parallax) || .04;
        const centre = (r.top + r.height / 2 - innerHeight / 2) / Math.max(1, innerHeight / 2);
        const y = Math.max(-18, Math.min(18, -centre * 18 * factor / .08));
        el.style.setProperty("--parallax-y", y.toFixed(1) + "px");
      });
      queued = false;
    };
    const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener("scroll",request,{passive:true}); addEventListener("resize",request); update();
  }

  // Six-airframe pinned horizontal archive.
  const journey = $(".aircraft-scroll-space"), viewport = $(".aircraft-track-viewport"), track = $(".aircraft-list");
  const cards = track ? $$("[data-aircraft-card]",track) : [];
  const counter = $("#aircraft-counter"), fill = $("#aircraft-progress-fill");
  const mobile = matchMedia("(max-width:760px)").matches;
  if (journey && viewport && track && cards.length) {
    const setCurrent = current => {
      if (counter) counter.innerHTML = String(current + 1).padStart(2,"0") + " <i>/</i> " + String(cards.length).padStart(2,"0");
      if (fill) fill.style.width = (current / Math.max(1,cards.length - 1) * 100).toFixed(1) + "%";
      cards.forEach((card,i) => card.classList.toggle("is-active",i === current));
    };
    if (!mobile && !reduce) {
      let queued = false;
      const update = () => {
        const rect = journey.getBoundingClientRect();
        const distance = Math.max(1,journey.offsetHeight - innerHeight);
        const p = Math.max(0,Math.min(1,-rect.top / distance));
        const maxX = Math.max(0,track.scrollWidth - viewport.clientWidth);
        const x = maxX * p;
        track.style.transform = "translate3d(" + (-x).toFixed(1) + "px,0,0)";
        const step = cards[0].getBoundingClientRect().width + 18;
        setCurrent(Math.min(cards.length - 1,Math.max(0,Math.round(x / step))));
        queued = false;
      };
      const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
      addEventListener("scroll",request,{passive:true}); addEventListener("resize",request); update();
    } else {
      const update = () => {
        const step = cards[0].getBoundingClientRect().width + 13;
        setCurrent(Math.min(cards.length - 1,Math.max(0,Math.round(viewport.scrollLeft / step))));
      };
      viewport.addEventListener("scroll",update,{passive:true}); update();
      if (reduce) track.style.transform = "none";
    }
  }

  // Pinned ATHENA subsystem story: update its index as each panel enters view.
  const sequencePanels = $$("[data-sequence-panel]");
  const sequenceCount = $("#sequence-count");
  if (sequencePanels.length && "IntersectionObserver" in window) {
    const sequenceObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const index = sequencePanels.indexOf(entry.target);
          sequencePanels.forEach((panel,i) => panel.classList.toggle("is-current",i === index));
          if (sequenceCount) sequenceCount.textContent = String(index + 1).padStart(2,"0") + " / " + String(sequencePanels.length).padStart(2,"0");
        }
      });
    }, {threshold:.55});
    sequencePanels.forEach(panel => sequenceObserver.observe(panel));
  }

  // Light tilt only on gallery cards, not on every project image.
  if (finePointer && !reduce) {
    $$(".diagram-card,.research-card").forEach(card => {
      card.addEventListener("pointermove",event => {
        const r = card.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width - .5;
        const y = (event.clientY - r.top) / r.height - .5;
        card.style.setProperty("--tilt-x",(-y * 1.7).toFixed(2) + "deg");
        card.style.setProperty("--tilt-y",(x * 2).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave",() => {
        card.style.setProperty("--tilt-x","0deg");
        card.style.setProperty("--tilt-y","0deg");
      });
    });
  }
})();