const progress = document.getElementById('scrollProgress');
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

function updateProgress() {
  if (!progress) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress, { passive: true });
updateProgress();

function setMenuOpen(open) {
  if (!mainNav || !menuToggle) return;
  mainNav.classList.toggle('open', open);
  menuToggle.classList.toggle('active', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => setMenuOpen(!mainNav.classList.contains('open')));
  mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 600 && mainNav.classList.contains('open')) setMenuOpen(false);
  });
}

const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });
  revealEls.forEach(el => observer.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('visible'));
}

const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');
let lastFocused = null;

function openLightbox(button) {
  if (!lightbox || !lightboxImage || !lightboxCaption) return;
  const img = button.querySelector('img');
  const card = button.closest('.work-card');
  if (!img || !card) return;
  const titleEl = card.querySelector('h3');
  const title = titleEl ? titleEl.innerText.replace('↗', '').trim() : '';
  lastFocused = document.activeElement;
  lightboxImage.src = img.src;
  lightboxImage.alt = img.alt;
  lightboxCaption.textContent = title.toUpperCase();
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  if (lightboxClose) lightboxClose.focus();
}

function closeLightbox() {
  if (!lightbox || !lightboxImage) return;
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  lightboxImage.removeAttribute('src');
  lightboxImage.alt = '';
  document.body.style.overflow = '';
  if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  lastFocused = null;
}

document.querySelectorAll('.work-track').forEach(track => {
  const items = Array.from(track.children);
  items.forEach(item => {
    const clone = item.cloneNode(true);
    clone.classList.add('work-clone');
    clone.setAttribute('aria-hidden', 'true');
    const btn = clone.querySelector('button');
    if (btn) btn.tabIndex = -1;
    track.appendChild(clone);
  });
});

document.querySelectorAll('.work-card').forEach(card => {
  const button = card.querySelector('.work-image');
  const heading = card.querySelector('h3');
  if (!button) return;
  button.addEventListener('click', () => openLightbox(button));
  if (heading) heading.addEventListener('click', () => openLightbox(button));
});

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (lightbox && lightbox.classList.contains('open')) closeLightbox();
  else if (mainNav && mainNav.classList.contains('open')) setMenuOpen(false);
});
