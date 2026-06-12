import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HEADING_SELECTOR = [
  'main .section__inner',
  'main .advantages__inner',
  'main .quality__inner',
  'main .catalog-item__inner',
  'main .contacts__section',
  'main .skidka__title',
  'main .bestseller__subhead',
  'main .bestseller__head',
  'main .banner__title',
].join(', ');

const BLOCK_SELECTOR = [
  'main .advantages__content',
  'main .bestseller__list',
  'main .category__list',
  'main .image__img',
  'main .catalog-item__content',
  'main .skidka__value',
  'main .skidka__content',
  'main .quality__img',
  'main .quality__block',
  'main .banner__wrapper',
  'main .edge__list',
  'main .sertificate__slider',
  'main .reviews__list',
  'main .questions__list',
  'main .contacts__information',
  'main .contacts__img',
].join(', ');

const FOOTER_SELECTOR = [
  'section.footer .footer__info',
  'section.footer .footer__bot',
].join(', ');

let refreshTimer;
let scrollIdleTimer;
let isUserScrolling = false;
let hasPendingRefresh = false;

export function connectLenisToScrollTrigger(lenis) {
  if (!lenis) return;

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);
}

function completeRevealsIfPastTrigger() {
  ScrollTrigger.getAll().forEach((st) => {
    const animation = st.animation;
    if (!animation || animation.progress() > 0) return;
    if (st.scroll() >= st.start) {
      animation.progress(1);
    }
  });
}

function runScrollRefresh() {
  ScrollTrigger.refresh();
  completeRevealsIfPastTrigger();
  hasPendingRefresh = false;
}

export function scheduleScrollRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    hasPendingRefresh = true;

    if (isUserScrolling) return;
    runScrollRefresh();
  }, 150);
}

function revealOnScroll(element, options = {}) {
  const { y = 50, duration = 0.8, stagger = 0, start = 'top 92%' } = options;

  // Устанавливаем начальные стили принудительно
  gsap.set(element, { 
    opacity: 0, 
    y: y,
    force3D: true, // Включаем аппаратное ускорение
  });

  const animation = gsap.to(element, {
    opacity: 1,
    y: 0,
    duration,
    stagger,
    ease: 'power2.out',
    force3D: true,
  });

  ScrollTrigger.create({
    trigger: element,
    start,
    once: true,
    invalidateOnRefresh: true,
    animation: animation,
    onRefresh: function(self) {
      if (animation.progress() > 0) return;
      if (self.scroll() >= self.start) {
        animation.progress(1);
      }
    },
  });

  return animation;
}

export function initHeroAnimation() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const hero = document.querySelector('.hero');
  if (!hero) return;

  // Устанавливаем начальные стили
  gsap.set('.hero .btn-primary', { opacity: 0, y: 20 });
  gsap.set('.hero__title', { opacity: 0, y: 30 });
  gsap.set('.hero__descr', { opacity: 0, y: 20 });
  gsap.set('.hero__social', { opacity: 0, y: 20 });
  gsap.set('.hero__item', { opacity: 0, y: 30 });
  gsap.set('.header', { opacity: 0 });
  gsap.set('.hero__bg-img', { opacity: 0, scale: 1.05 });

  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

  tl.to('.header', { opacity: 1, duration: 0.6 })
    .to('.hero__bg-img', { opacity: 1, scale: 1, duration: 1 }, 0)
    .to('.hero__title', { opacity: 1, y: 0, duration: 0.8 }, 0.2)
    .to('.hero__descr', { opacity: 1, y: 0, duration: 0.6 }, '-=0.5')
    .to('.hero__social', { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
    .to('.hero__item', { opacity: 1, y: 0, duration: 0.6, stagger: 0.12 }, '-=0.3')
    .to('.hero .btn-primary', { opacity: 1, y: 0, duration: 0.5, clearProps: 'all' }, '-=0.2');
}

export function initScrollAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const headings = document.querySelectorAll(HEADING_SELECTOR);
  const blocks = document.querySelectorAll(BLOCK_SELECTOR);
  const footerBlocks = document.querySelectorAll(FOOTER_SELECTOR);

  console.log('Found headings:', headings.length);
  console.log('Found blocks:', blocks.length);
  console.log('Found footer blocks:', footerBlocks.length);

  headings.forEach((heading) => {
    revealOnScroll(heading, { y: 40, duration: 0.7 });
  });

  blocks.forEach((block) => {
    revealOnScroll(block, { y: 60, duration: 0.9 });
  });

  footerBlocks.forEach((block) => {
    revealOnScroll(block, { y: 60, duration: 0.9, start: 'top bottom' });
  });

  ScrollTrigger.refresh();
  completeRevealsIfPastTrigger();
  scheduleScrollRefresh();
}

export function setupScrollRefresh() {
  const markUserScrolling = () => {
    isUserScrolling = true;
    clearTimeout(scrollIdleTimer);
    // Ждём полного окончания прокрутки (включая инерцию), и только потом refresh.
    scrollIdleTimer = window.setTimeout(() => {
      isUserScrolling = false;
      if (hasPendingRefresh) runScrollRefresh();
    }, 180);
  };

  window.addEventListener('load', scheduleScrollRefresh, { once: true });
  window.addEventListener('resize', scheduleScrollRefresh);
  window.addEventListener('scroll', markUserScrolling, { passive: true });

  document.fonts?.ready?.then(scheduleScrollRefresh);

  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    if (img.complete) return;
    img.addEventListener('load', scheduleScrollRefresh, { once: true });
  });
}

export function initAnimations() {
  initHeroAnimation();
  initScrollAnimations();
  setupScrollRefresh();
}