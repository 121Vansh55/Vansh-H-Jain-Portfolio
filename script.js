const menuToggle = document.getElementById('menuToggle');
const siteNav = document.getElementById('siteNav');
menuToggle?.addEventListener('click', () => {
  const open = siteNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
siteNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  siteNav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Open navigation');
}));

const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const closeButton = document.getElementById('lightboxClose');
let lastFocused = null;
function openLightbox(src, caption, alt='') {
  if (!lightbox || !lightboxImage) return;
  lastFocused = document.activeElement;
  lightboxImage.src = src;
  lightboxImage.alt = alt || caption || 'Expanded project image';
  lightboxCaption.textContent = caption || '';
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  closeButton?.focus();
}
function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  lightboxImage.src = '';
  document.body.classList.remove('no-scroll');
  lastFocused?.focus?.();
}
document.querySelectorAll('.gallery-image, .gallery-tile').forEach(button => {
  button.addEventListener('click', () => {
    const img = button.querySelector('img');
    openLightbox(button.dataset.full || img?.src || '', button.dataset.caption || '', img?.alt || '');
  });
});
document.querySelectorAll('.inline-image-link').forEach(button => {
  button.addEventListener('click', () => openLightbox(button.dataset.full || 'assets/rocket-in-hand.webp', button.dataset.caption || 'Rocket dimensional layout', 'Rocket dimensional layout'));
});
closeButton?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && lightbox?.classList.contains('open')) closeLightbox(); });
