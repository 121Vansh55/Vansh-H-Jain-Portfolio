/* Version 07 interactions — progressively enhanced and reduced-motion aware. */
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

  // Independent V7-style pinned field studies: VAYU first, ATHENA next.
  const cinematicJourneys = $$(".cinematic-journey[data-journey-section]");
  let journeyQueued = false;
  const clamp01 = value => Math.max(0, Math.min(1, value));
  const smooth = (a, b, x) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const updateCinematicJourneys = () => {
    cinematicJourneys.forEach(section => {
      const scene = $(".journey-scene", section);
      const copy = $(".journey-scene-copy", section);
      if (!scene || !copy) return;
      const rect = section.getBoundingClientRect();
      const distance = Math.max(1, section.offsetHeight - innerHeight);
      const p = reduce ? 1 : clamp01(-rect.top / distance);
      const copyIn = smooth(.035, .16, p);
      const copyOut = 1 - smooth(.92, .995, p);

      // Keep one full-screen field photograph in place for the whole pinned chapter.
      scene.style.setProperty("--scene-opacity", "1");
      scene.style.setProperty("--scene-scale", (1.075 - .075 * smooth(0,.9,p)).toFixed(3));
      copy.style.setProperty("--scene-copy-opacity", (reduce ? 1 : copyIn * copyOut).toFixed(3));
      copy.style.setProperty("--scene-copy-y", (reduce ? 0 : (1 - copyIn) * 25).toFixed(1) + "px");
    });
    journeyQueued = false;
  };
  const requestJourneyUpdate = () => {
    if (!journeyQueued) {
      journeyQueued = true;
      requestAnimationFrame(updateCinematicJourneys);
    }
  };
  if (cinematicJourneys.length) {
    if (!reduce) {
      addEventListener("scroll", requestJourneyUpdate, {passive:true});
      addEventListener("resize", requestJourneyUpdate);
    }
    updateCinematicJourneys();
  }

  // Activa and Alpha arrive as matching full-screen technical chapters.
  const chapterSections = $$(".chapter-bridge");
  let chapterQueued = false;
  const updateChapters = () => {
    chapterSections.forEach(section => {
      const stage = $(".chapter-bridge-stage", section);
      if (!stage) return;
      const rect = section.getBoundingClientRect();
      const distance = Math.max(1, section.offsetHeight - innerHeight);
      const p = reduce ? 1 : clamp01(-rect.top / distance);
      const reveal = smooth(.06,.43,p);
      const settle = smooth(.0,.9,p);
      stage.style.setProperty("--chapter-scale", (1.12 - .12 * settle).toFixed(3));
      stage.style.setProperty("--chapter-art-opacity", (.42 + .58 * smooth(.08,.56,p)).toFixed(3));
      stage.style.setProperty("--chapter-copy-opacity", reveal.toFixed(3));
      stage.style.setProperty("--chapter-title-opacity", smooth(.16,.5,p).toFixed(3));
      stage.style.setProperty("--chapter-body-opacity", smooth(.28,.62,p).toFixed(3));
      stage.style.setProperty("--chapter-copy-y", ((1 - reveal) * 30).toFixed(1) + "px");
      stage.style.setProperty("--chapter-step-opacity", smooth(.35,.68,p).toFixed(3));
      stage.style.setProperty("--chapter-step-y", ((1 - smooth(.35,.68,p)) * 12).toFixed(1) + "px");
      stage.style.setProperty("--chapter-darkness",(.08+.54*smooth(.02,.82,p)).toFixed(3));
    });
    chapterQueued = false;
  };
  const requestChapterUpdate = () => {
    if (!chapterQueued) {
      chapterQueued = true;
      requestAnimationFrame(updateChapters);
    }
  };
  if (chapterSections.length) {
    if (!reduce) {
      addEventListener("scroll", requestChapterUpdate, {passive:true});
      addEventListener("resize", requestChapterUpdate);
    }
    updateChapters();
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

  // Six-airframe pinned horizontal archive with individual aircraft imagery.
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

  // Slideshow logic: timed transitions, manual controls and reduced-motion support.
  const galleries = $$("[data-carousel]");
  galleries.forEach(gallery => {
    const img = $("[data-carousel-image]", gallery);
    const slideNodes = $$("[data-carousel-slides] [data-src]", gallery);
    const prev = $("[data-carousel-prev]", gallery);
    const next = $("[data-carousel-next]", gallery);
    const counter = $("[data-carousel-count]", gallery);
    const progress = $("[data-carousel-progress]", gallery);
    if (!img || slideNodes.length < 2) return;
    const slides = slideNodes.map(node => ({src:node.dataset.src,alt:node.dataset.alt || "",place:node.dataset.place || ""}));
    const place = $("[data-carousel-place]", gallery);
    let current = 0, timer = 0, paused = false;
    const interval = Math.max(2200, Number(gallery.dataset.interval) || 3200);
    const show = index => {
      current = (index + slides.length) % slides.length;
      const slide = slides[current];
      if (place) { if (slide.place) place.textContent = slide.place; place.style.visibility = slide.place ? "visible" : "hidden"; }
      if (img.getAttribute("src") !== slide.src) {
        const preload = new Image();
        preload.onload = () => { img.src = slide.src; img.alt = slide.alt; };
        preload.onerror = () => { img.alt = slide.alt; };
        preload.src = slide.src;
      } else img.alt = slide.alt;
      if (counter) counter.textContent = String(current+1).padStart(2,"0") + " / " + String(slides.length).padStart(2,"0");
      if (progress) progress.style.width = ((current+1)/slides.length*100) + "%";
    };
    const stop = () => { paused = true; if (timer) clearInterval(timer); timer = 0; };
    const start = () => {
      if (reduce || document.hidden || timer) return;
      paused = false;
      timer = setInterval(() => { if (!paused) show(current+1); }, interval);
    };
    prev?.addEventListener("click", () => { show(current-1); stop(); });
    next?.addEventListener("click", () => { show(current+1); stop(); });
    gallery.addEventListener("mouseenter", stop);
    gallery.addEventListener("mouseleave", start);
    gallery.addEventListener("focusin", stop);
    gallery.addEventListener("focusout", start);
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    show(0);
    start();
  });

  // Separate gallery page: accessible image lightbox.
  const galleryLightbox = $("#gallery-lightbox");
  const galleryLightboxImage = $("#gallery-lightbox-image");
  const galleryLightboxCaption = $("#gallery-lightbox-caption");
  const galleryLightboxClose = $("#gallery-lightbox-close");
  let galleryLastFocus = null;
  const closeGalleryLightbox = () => {
    if (!galleryLightbox) return;
    galleryLightbox.classList.remove("open");
    galleryLightbox.setAttribute("aria-hidden", "true");
    if (galleryLightboxImage) galleryLightboxImage.src = "";
    document.body.classList.remove("lightbox-open");
    galleryLastFocus?.focus?.();
  };
  $$("[data-gallery-open]").forEach(button => button.addEventListener("click", () => {
    if (!galleryLightbox || !galleryLightboxImage) return;
    galleryLastFocus = document.activeElement;
    galleryLightboxImage.src = button.dataset.full || button.querySelector("img")?.src || "";
    galleryLightboxImage.alt = button.querySelector("img")?.alt || "";
    if (galleryLightboxCaption) galleryLightboxCaption.textContent = button.dataset.caption || "";
    galleryLightbox.classList.add("open");
    galleryLightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    galleryLightboxClose?.focus();
  }));
  // Activa views and drawing sheets open in the same lightbox.
  $$(".component-image[role=button]").forEach(box => {
    const open = () => {
      const picture = box.querySelector("img");
      if (!galleryLightbox || !galleryLightboxImage || !picture) return;
      galleryLastFocus = box;
      galleryLightboxImage.src = picture.getAttribute("src");
      galleryLightboxImage.alt = picture.alt;
      if (galleryLightboxCaption) {
        const link = document.createElement("a");
        link.href = picture.getAttribute("src"); link.target = "_blank"; link.rel = "noopener";
        link.textContent = "Open full size ↗";
        galleryLightboxCaption.replaceChildren(picture.alt + " · ", link);
      }
      galleryLightbox.classList.add("open");
      galleryLightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("lightbox-open");
      galleryLightboxClose?.focus();
    };
    box.addEventListener("click", open);
    box.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); }
    });
  });
  galleryLightboxClose?.addEventListener("click", closeGalleryLightbox);
  galleryLightbox?.addEventListener("click", event => { if (event.target === galleryLightbox) closeGalleryLightbox(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeGalleryLightbox(); });
})();

/* Focused image carousels for Activa component groups and ALPHA drawing sheets. */
(() => {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  document.querySelectorAll("[data-focus-carousel]").forEach(card => {
    const image=card.querySelector("[data-focus-image]");
    const slides=[...card.querySelectorAll("[data-focus-slides] [data-src]")];
    const count=card.querySelector("[data-focus-count]");
    const progress=card.querySelector("[data-focus-progress]");
    const previous=card.querySelector("[data-focus-prev]");
    const next=card.querySelector("[data-focus-next]");
    const label=card.querySelector("[data-focus-label]");
    const backdrop=card.querySelector("[data-focus-backdrop]");
    if(!image||slides.length<2)return;
    let index=0,timer=0,visible=!("IntersectionObserver" in window);
    const show=n=>{
      index=(n+slides.length)%slides.length;
      const item=slides[index];
      image.src=item.dataset.src;
      image.alt=item.dataset.alt||"";
      if(label)label.textContent=item.dataset.label||"";
      if(backdrop)backdrop.src=item.dataset.src;
      image.classList.toggle("is-drawing",item.dataset.drawing==="true");
      if(count)count.textContent=String(index+1).padStart(2,"0")+" / "+String(slides.length).padStart(2,"0");
      if(progress)progress.style.width=((index+1)/slides.length*100)+"%";
    };
    const stop=()=>{if(timer)clearInterval(timer);timer=0;};
    const start=()=>{if(reduced||document.hidden||!visible)return;stop();timer=setInterval(()=>show(index+1),Number(card.dataset.interval)||4000);};
    previous?.addEventListener("click",()=>{show(index-1);start();});
    next?.addEventListener("click",()=>{show(index+1);start();});
    card.addEventListener("mouseenter",stop);card.addEventListener("mouseleave",start);
    card.addEventListener("focusin",stop);card.addEventListener("focusout",start);
    document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
    show(0);start();
    if("IntersectionObserver" in window){
      new IntersectionObserver(([entry])=>{
        if(entry.intersectionRatio>=.35){if(!visible){visible=true;start();}}
        else if(!entry.isIntersecting){visible=false;stop();show(0);}
      },{threshold:[0,.35]}).observe(card);
    }
  });
})();
