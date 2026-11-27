const toggle=document.getElementById("menuToggle");
const nav=document.getElementById("siteNav");
if(toggle&&nav){
  toggle.addEventListener("click",()=>{
    const open=nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded",String(open));
    toggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");
  });
  nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded","false");
  }));
}
const year=document.getElementById("year");
if(year)year.textContent=new Date().getFullYear();
const lightbox=document.getElementById("lightbox");
const lightboxImage=document.getElementById("lightboxImage");
const lightboxCaption=document.getElementById("lightboxCaption");
const closeButton=document.getElementById("lightboxClose");
function closeLightbox(){
  if(!lightbox)return;
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
}
document.querySelectorAll(".project-media img,.other-projects-media img").forEach(img=>{
  img.tabIndex=0;
  img.setAttribute("role","button");
  img.setAttribute("aria-label","Open larger image");
  const open=()=>{
    if(!lightbox)return;
    lightboxImage.src=img.src;
    lightboxImage.alt=img.alt;
    lightboxCaption.textContent=img.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden","false");
    document.body.style.overflow="hidden";
    closeButton.focus();
  };
  img.addEventListener("click",open);
  img.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});
});
if(closeButton)closeButton.addEventListener("click",closeLightbox);
if(lightbox)lightbox.addEventListener("click",e=>{if(e.target===lightbox)closeLightbox();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeLightbox();});

// Portfolio motion layer: gentle reveals, scroll progress, and reduced-motion support.
(function(){
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progress = document.createElement("div");
  progress.id = "scrollProgress";
  progress.setAttribute("aria-hidden", "true");
  document.body.prepend(progress);

  const updateProgress = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    progress.style.transform = "scaleX(" + Math.max(0, Math.min(1, ratio)) + ")";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll(
      ".hero-copy, .hero-visual, .proof-item, .section-heading, .project-feature, .programme-card, .process-step, .mini-project, .taildragger-note, .about-copy, .about-details, .contact-section > *"
    );
    revealTargets.forEach((node, index) => {
      node.classList.add("reveal-item");
      node.style.transitionDelay = (Math.min(index % 4, 3) * 70) + "ms";
    });
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealTargets.forEach(node => observer.observe(node));
  }
})();
