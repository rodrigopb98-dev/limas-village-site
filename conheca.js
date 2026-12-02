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
