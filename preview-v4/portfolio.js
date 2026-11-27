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


/* VERSION 04 — distinct interactions across the portfolio. */
(function(){
  const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine=window.matchMedia&&window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const heroVisual=document.querySelector(".hero-visual");
  const heroPhoto=document.querySelector(".hero-photo");
  if(fine&&!reduced&&heroVisual&&heroPhoto){
    heroVisual.addEventListener("pointermove",event=>{
      const r=heroVisual.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;
      heroPhoto.style.transform="rotateY("+(x*2.8).toFixed(2)+"deg) rotateX("+(-y*2.2).toFixed(2)+"deg) translate3d("+(x*5).toFixed(1)+"px,"+(y*5).toFixed(1)+"px,0)";
    });
    heroVisual.addEventListener("pointerleave",()=>heroPhoto.style.transform="");
  }
  const depth=[...document.querySelectorAll("[data-parallax]")].filter(el=>!el.closest(".flightline-story"));
  let depthPending=false;
  const updateDepth=()=>{
    const vh=innerHeight||800;
    depth.forEach(el=>{
      const r=el.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;
      const f=Number(el.dataset.parallax)||.04,center=(r.top+r.height/2-vh/2)/(vh/2);
      const y=Math.max(-12,Math.min(12,-center*18*f/.1));
      el.style.setProperty("--parallax-y",y.toFixed(1)+"px");
    });depthPending=false;
  };
  const requestDepth=()=>{if(!depthPending){depthPending=true;requestAnimationFrame(updateDepth);}};
  if(!reduced){addEventListener("scroll",requestDepth,{passive:true});addEventListener("resize",requestDepth);updateDepth();}

  const journey=document.querySelector(".aircraft-scroll-space"),viewport=journey&&journey.querySelector(".aircraft-track-viewport"),track=journey&&journey.querySelector(".aircraft-list");
  const cards=track?[...track.querySelectorAll("[data-aircraft-card]")]:[];
  const counter=document.getElementById("aircraft-counter"),fill=document.getElementById("aircraft-progress-fill");
  const mobile=matchMedia&&matchMedia("(max-width: 760px)").matches;
  if(journey&&viewport&&track&&cards.length&&!mobile&&!reduced){
    let pending=false;
    const update=()=>{
      const rect=journey.getBoundingClientRect(),travel=Math.max(1,journey.offsetHeight-innerHeight);
      const p=Math.max(0,Math.min(1,-rect.top/travel)),maxX=Math.max(0,track.scrollWidth-viewport.clientWidth),x=maxX*p;
      track.style.transform="translate3d("+(-x).toFixed(1)+"px,0,0)";
      const step=cards[0].getBoundingClientRect().width+18,current=Math.min(cards.length-1,Math.max(0,Math.round(x/step)));
      if(counter)counter.innerHTML=String(current+1).padStart(2,"0")+" <i>/</i> "+String(cards.length).padStart(2,"0");
      if(fill)fill.style.width=(p*100).toFixed(2)+"%";
      cards.forEach((card,i)=>card.classList.toggle("is-active",i===current));pending=false;
    };
    const request=()=>{if(!pending){pending=true;requestAnimationFrame(update);}};
    addEventListener("scroll",request,{passive:true});addEventListener("resize",request);update();
  }else if(viewport&&cards.length){
    const updateMobile=()=>{
      const step=cards[0].getBoundingClientRect().width+13,current=Math.min(cards.length-1,Math.max(0,Math.round(viewport.scrollLeft/step)));
      if(counter)counter.innerHTML=String(current+1).padStart(2,"0")+" <i>/</i> "+String(cards.length).padStart(2,"0");
      if(fill)fill.style.width=(current/(cards.length-1)*100).toFixed(2)+"%";
      cards.forEach((card,i)=>card.classList.toggle("is-active",i===current));
    };
    viewport.addEventListener("scroll",updateMobile,{passive:true});updateMobile();
  }

  const process=document.getElementById("process-strip"),quote=document.querySelector(".process-quote"),profile=document.querySelector(".profile-motion-panel");
  [process,quote,profile].filter(Boolean).forEach(el=>el.classList.add("is-visible"));
  if(process&&!reduced){
    let pending=false;
    const update=()=>{
      const r=process.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));
      process.style.setProperty("--process-progress",p.toFixed(3));
      const active=Math.min(4,Math.floor(p*5));
      [...process.children].forEach((step,i)=>step.classList.toggle("process-active",i<=active));pending=false;
    };
    const request=()=>{if(!pending){pending=true;requestAnimationFrame(update);}};
    addEventListener("scroll",request,{passive:true});addEventListener("resize",request);update();
  }

  if(fine&&!reduced){
    document.querySelectorAll(".research-card,.diagram-card").forEach(card=>{
      card.addEventListener("pointermove",event=>{
        const r=card.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;
        if(card.classList.contains("research-card"))card.style.transform="perspective(900px) rotateY("+(-x*2.8).toFixed(2)+"deg) rotateX("+(-y*2.2).toFixed(2)+"deg) translateY(-7px)";
      });
      card.addEventListener("pointerleave",()=>card.style.transform="");
    });
  }
  const marquee=document.querySelector(".contact-marquee-track");
  if(marquee){marquee.addEventListener("mouseenter",()=>marquee.style.animationPlayState="paused");marquee.addEventListener("mouseleave",()=>marquee.style.animationPlayState="running");}
})();
