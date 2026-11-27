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