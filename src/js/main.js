import '@/styles/style.scss';
import 'lenis/dist/lenis.css';
import Lenis from 'lenis';
import {
  connectLenisToScrollTrigger,
  initHeroAnimation,
  initScrollAnimations,
  setupScrollRefresh,
  scheduleScrollRefresh,
} from './animations';

function initQuestionsAccordion() {
  const items = document.querySelectorAll('.questions__item');
  if (!items.length) return;

  items.forEach((item) => {
    const head = item.querySelector('.questions__head');
    const answer = item.querySelector('.questions__answer');
    if (!head || !answer) return;

    head.addEventListener('click', () => {
      const isOpen = item.classList.contains('questions__item--open');

      items.forEach((other) => {
        if (other === item) return;
        other.classList.remove('questions__item--open');
        const otherHead = other.querySelector('.questions__head');
        const otherAnswer = other.querySelector('.questions__answer');
        otherHead?.setAttribute('aria-expanded', 'false');
        otherAnswer?.setAttribute('aria-hidden', 'true');
      });

      item.classList.toggle('questions__item--open', !isOpen);
      head.setAttribute('aria-expanded', String(!isOpen));
      answer.setAttribute('aria-hidden', String(isOpen));
    });
  });
}

function initSmoothScroll() {
  const isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0;

  if (isTouchDevice) {
    return null;
  }

  const lenis = new Lenis({
    autoRaf: false,
    smoothWheel: true,
    syncTouch: false,
    lerp: 0.2,
    allowNestedScroll: true,
  });

  connectLenisToScrollTrigger(lenis);

  return lenis;
}

function initPageNavigation(lenis) {
  const links = document.querySelectorAll('[data-goto]');
  if (!links.length) return;

  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const selector = link.getAttribute('data-goto');
      if (!selector) return;

      const target = document.querySelector(selector);
      if (!target) return;

      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { duration: 1 });
        return;
      }

      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

async function initSwiper() {
  const slider = document.querySelector('.sertificate__slider');
  if (!slider) return;

  const [{ default: Swiper }] = await Promise.all([
    import('swiper'),
    import('swiper/css'),
  ]);

  new Swiper('.sertificate__slider', {
    slidesPerView: 1,
    spaceBetween: 10,
    breakpoints: {
      650: {
        slidesPerView: 1,
        spaceBetween: 20,
      },
      976: {
        slidesPerView: 2,
        spaceBetween: 20,
      },
      1250: {
        slidesPerView: 3,
        spaceBetween: 20,
      },
    },
  });
}

function initCatalogItem() {
  const sections = document.querySelectorAll('.catalog-item');
  if (!sections.length) return;

  const desktopQuery = window.matchMedia('(min-width: 1025px)');

  sections.forEach((section) => {
    const list = section.querySelector('.catalog-item__list');
    const button = section.querySelector('.catalog-item__more');
    if (!list || !button) return;

    const items = list.querySelectorAll('.catalog-item__item');

    const getVisibleLimit = () => (desktopQuery.matches ? 3 : 2);

    const resetExpanded = () => {
      section.classList.remove('catalog-item--expanded');
      button.textContent = 'Смотреть всё';
    };

    const updateButton = () => {
      const hasHidden = items.length > getVisibleLimit();
      button.hidden = !hasHidden;

      if (!hasHidden) {
        resetExpanded();
      }
    };

    button.addEventListener('click', () => {
      const isExpanded = section.classList.toggle('catalog-item--expanded');
      button.textContent = isExpanded ? 'Свернуть' : 'Смотреть всё';
    });

    desktopQuery.addEventListener('change', () => {
      resetExpanded();
      updateButton();
    });

    updateButton();
  });
}

// ========== ОСНОВНАЯ ИНИЦИАЛИЗАЦИЯ ==========

// 1. Сразу инициализируем hero анимацию (не зависит от Swiper)
initHeroAnimation();

// 2. Инициализируем остальные компоненты
initQuestionsAccordion();
const lenis = initSmoothScroll();
initPageNavigation(lenis);
initCatalogItem();

// 3. Загружаем Swiper и после этого инициализируем scroll анимации
initSwiper().finally(() => {
  // Небольшая задержка для гарантии, что все элементы DOM готовы
  setTimeout(() => {
    initScrollAnimations(); // Эта функция импортирована из animations.js
    setupScrollRefresh();   // Эта функция импортирована из animations.js
    scheduleScrollRefresh(); // Эта функция импортирована из animations.js
  }, 50);
});