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
// All movement follows native scrolling; there is no wheel or touch interception.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const narrowScreen = matchMedia('(max-width: 760px)');
const clamp = (value) => Math.max(0, Math.min(1, value));
const heroStage = document.querySelector('.hero-stage');
const steps = [...document.querySelectorAll('.tour-step')];
const navigation = [...document.querySelectorAll('.chapter-nav a')];
let motionTracks = [];
let pendingFrame = 0;
function makeTrack(element, frames, position) {
  if (!element || typeof element.animate !== 'function') return;
  const animation = element.animate(frames, {duration:1000,fill:'both',easing:'linear'});
  animation.pause();
  motionTracks.push({animation,position});
}
function drawJourney() {
  pendingFrame = 0;
  const height = window.innerHeight;
  if (!reducedMotion.matches) motionTracks.forEach(({animation,position}) => { animation.currentTime = clamp(position(height)) * 1000; });
  let current = navigation[0];
  navigation.forEach((link) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target && target.getBoundingClientRect().top <= height * .45) current = link;
  });
  navigation.forEach((link) => {
    if (link === current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function queueJourney() { if (!pendingFrame) pendingFrame = requestAnimationFrame(drawJourney); }
function configureJourney() {
  motionTracks.forEach(({animation}) => animation.cancel());
  motionTracks = [];
  if (!reducedMotion.matches) {
    const hero = document.querySelector('.hero');
    makeTrack(hero,[{clipPath:narrowScreen.matches?'inset(0 3% round 16px)':'inset(0 4% round 24px)'},{clipPath:'inset(0 0% round 0px)'}],() => -heroStage.getBoundingClientRect().top / (heroStage.offsetHeight * .5));
    makeTrack(document.querySelector('.hero-content'),[{opacity:1,transform:'translateY(0)'},{opacity:.25,transform:'translateY(35px)'}],() => (-heroStage.getBoundingClientRect().top - heroStage.offsetHeight*.25) / (heroStage.offsetHeight*.65));
    makeTrack(document.querySelector('.reading-progress'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],height => window.scrollY / Math.max(1,document.documentElement.scrollHeight-height));
    if (!narrowScreen.matches) {
      steps.slice(1).forEach((step,index) => makeTrack(document.querySelector('.frame-'+(index+1)),[{opacity:0},{opacity:1}],height => (height*.7-step.getBoundingClientRect().top)/(height*.35)));
    }
  }
  drawJourney();
}
window.addEventListener('scroll',queueJourney,{passive:true});
window.addEventListener('resize',queueJourney,{passive:true});
window.addEventListener('load',queueJourney,{once:true});
reducedMotion.addEventListener('change',configureJourney);
narrowScreen.addEventListener('change',configureJourney);
if ('ResizeObserver' in window) new ResizeObserver(queueJourney).observe(document.body);
configureJourney();
