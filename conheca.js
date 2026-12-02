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
// Paused animations follow scroll position in both directions, never a timer.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
if (typeof Element.prototype.animate === 'function') {
  const clampProgress = (value) => Math.max(0, Math.min(1, value));
  let movements = [];
  let readingAnimation;
  let queuedFrame = 0;
  function pausedAnimation(element, frames) {
    const animation = element.animate(frames, {duration:1000, fill:'both', easing:'linear'});
    animation.pause();
    animation.currentTime = 0;
    return animation;
  }
  function updateScrollMotion() {
    queuedFrame = 0;
    if (motionPreference.matches) return;
    const viewport = window.innerHeight;
    const scrollRange = document.documentElement.scrollHeight - viewport;
    if (readingAnimation) readingAnimation.currentTime = clampProgress(scrollRange > 0 ? window.scrollY / scrollRange : 0) * 1000;
    movements.forEach(({anchor, animation}) => {
      const rect = anchor.getBoundingClientRect();
      animation.currentTime = clampProgress((viewport - rect.top) / (viewport + rect.height)) * 1000;
    });
  }
  function scheduleScrollMotion() {
    if (!queuedFrame && !motionPreference.matches) queuedFrame = requestAnimationFrame(updateScrollMotion);
  }
  function configureScrollMotion() {
    movements.forEach(({animation}) => animation.cancel());
    movements = [];
    if (readingAnimation) readingAnimation.cancel();
    readingAnimation = null;
    if (motionPreference.matches) return;
    const progress = document.querySelector('.reading-progress');
    if (progress) readingAnimation = pausedAnimation(progress, [{transform:'scaleX(0)'},{transform:'scaleX(1)'}]);
    document.querySelectorAll('.intro h2, .story-copy, .film-copy, .more-spaces h2, .new-album h2, .closing h2').forEach((element) => {
      movements.push({anchor:element.closest('section'), animation:pausedAnimation(element,[{transform:'translateY(24px)'},{transform:'translateY(-12px)'}])});
    });
    document.querySelectorAll('.story .photo-wrap img').forEach((element) => {
      movements.push({anchor:element.closest('section'), animation:pausedAnimation(element,[{transform:'scale(1.035)'},{transform:'scale(1)'}])});
    });
    updateScrollMotion();
  }
  window.addEventListener('scroll', scheduleScrollMotion, {passive:true});
  window.addEventListener('resize', scheduleScrollMotion, {passive:true});
  window.addEventListener('load', scheduleScrollMotion, {once:true});
  motionPreference.addEventListener('change', configureScrollMotion);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleScrollMotion).observe(document.body);
  configureScrollMotion();
}
