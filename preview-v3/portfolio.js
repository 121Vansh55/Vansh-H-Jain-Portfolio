const navButton=document.querySelector(".nav-toggle");
const nav=document.querySelector(".nav-links");
if(navButton&&nav){
  navButton.addEventListener("click",()=>{
    const isOpen=nav.classList.toggle("open");
    navButton.setAttribute("aria-expanded",String(isOpen));
    navButton.setAttribute("aria-label",isOpen?"Close navigation":"Open navigation");
  });
  nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
    nav.classList.remove("open");
    navButton.setAttribute("aria-expanded","false");
  }));
}
const year=document.getElementById("year");
if(year)year.textContent=new Date().getFullYear();
const progress=document.querySelector(".reading-progress");
const updateProgress=()=>{
  if(!progress)return;
  const range=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.transform="scaleX("+(range>0?Math.min(1,window.scrollY/range):0)+")";
};
window.addEventListener("scroll",updateProgress,{passive:true});
window.addEventListener("resize",updateProgress);
updateProgress();
const reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(!reduceMotion&&"IntersectionObserver" in window){
  const items=document.querySelectorAll(".case,.aircraft-list article,.research-card,.method-strip>div,.about-main,.about-detail");
  items.forEach((item,index)=>{item.classList.add("reveal");item.style.transitionDelay=(index%3)*65+"ms";});
  const observer=new IntersectionObserver((entries,obs)=>{
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");obs.unobserve(entry.target);}});
  },{threshold:.1,rootMargin:"0px 0px -30px 0px"});
  items.forEach(item=>observer.observe(item));
}

/* Scroll-linked field-story expansion: one feature moment, not motion on every section. */
(function(){
  const story=document.querySelector(".flightline-story");
  const sticky=story&&story.querySelector(".flightline-sticky");
  if(!story||!sticky)return;
  const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced)return;
  let rafPending=false;
  const update=()=>{
    const rect=story.getBoundingClientRect();
    const range=Math.max(1,story.offsetHeight-window.innerHeight);
    const p=Math.max(0,Math.min(1,-rect.top/range));
    const inset=Math.round(58*(1-p));
    const radius=(9*(1-p)).toFixed(1)+"px";
    const scale=(1.12-.12*p).toFixed(3);
    const reveal=Math.max(0,Math.min(1,(p-.17)/.38));
    sticky.style.setProperty("--story-progress",p.toFixed(3));
    sticky.style.setProperty("--story-clip",inset+"px "+Math.round(inset*1.02)+"px "+inset+"px");
    sticky.style.setProperty("--story-radius",radius);
    sticky.style.setProperty("--story-scale",scale);
    sticky.style.setProperty("--story-copy-opacity",reveal.toFixed(3));
    sticky.style.setProperty("--story-copy-y",(26*(1-reveal)).toFixed(1)+"px");
    rafPending=false;
  };
  const requestUpdate=()=>{
    if(!rafPending){rafPending=true;requestAnimationFrame(update);}
  };
  window.addEventListener("scroll",requestUpdate,{passive:true});
  window.addEventListener("resize",requestUpdate);
  update();
})();
