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
