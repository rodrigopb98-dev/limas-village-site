'use strict';
const gallery = document.querySelector('.gallery');
const controls = document.querySelector('.gallery-controls');
if (gallery && controls) {
  controls.hidden = false;
  controls.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-direction]');
    if (!button) return;
    const direction = Number(button.dataset.direction);
    const distance = gallery.querySelector('figure').getBoundingClientRect().width + parseFloat(getComputedStyle(gallery).gap);
    gallery.scrollBy({ left: direction * distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
}
const floating = document.querySelector('.floating');
const closing = document.querySelector('.closing');
if (floating && closing && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    floating.classList.toggle('is-hidden', entry.isIntersecting);
  }, { threshold: 0 }).observe(closing);
}
const photoDialog = document.querySelector('.photo-dialog');
if (photoDialog && typeof photoDialog.showModal === 'function') {
  let opener;
  document.querySelectorAll('.photo-link').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const original = link.querySelector('img');
      const expanded = photoDialog.querySelector('img');
      expanded.src = link.href;
      expanded.alt = original.alt;
      photoDialog.querySelector('.photo-caption').textContent = original.alt;
      photoDialog.showModal();
    });
  });
  photoDialog.querySelector('.close-photo').addEventListener('click', () => photoDialog.close());
  photoDialog.addEventListener('click', (event) => { if (event.target === photoDialog) photoDialog.close(); });
  photoDialog.addEventListener('close', () => { if (opener) opener.focus({preventScroll:true}); });
}
// Animate visible content once; content remains accessible without JavaScript.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
  const activeAnimations = new Set();
  const entranceObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entranceObserver.unobserve(entry.target);
      if (motionPreference.matches) return;
      const divider = entry.target.classList.contains('journey-divider');
      const animation = entry.target.animate(
        divider
          ? [{ opacity: 0.3, transform: 'scaleX(.8)' }, { opacity: 1, transform: 'scaleX(1)' }]
          : [{ opacity: 0.65, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: divider ? 900 : 650, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
      activeAnimations.add(animation);
      animation.finished.then(() => activeAnimations.delete(animation)).catch(() => activeAnimations.delete(animation));
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.journey-divider, .intro h2, .story-copy, .photo-wrap, .film-copy, .spaces-album figure, .new-album h2, .album-strip figure, .gallery figure, .closing h2').forEach((element) => entranceObserver.observe(element));
  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) activeAnimations.forEach((animation) => animation.cancel());
  });
}
