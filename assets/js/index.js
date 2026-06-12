import { g as gsapWithCSS, S as ScrollTrigger, L as Lenis } from "./vendor.js";
(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity)
      fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy)
      fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous")
      fetchOpts.credentials = "omit";
    else
      fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
const style = "";
function lockBody() {
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  document.documentElement.style.setProperty("--scrollbar-width", `${scrollbarWidth}px`);
  document.body.classList.add("_lock", "_menu-open");
}
function unlockBody() {
  document.body.classList.remove("_lock", "_menu-open");
}
function initMenu() {
  const menu = document.querySelector(".menu");
  const overlay = document.querySelector(".menu-overlay");
  if (!menu || !overlay)
    return;
  document.body.appendChild(overlay);
  const icon = menu.querySelector(".menu__icon");
  const backdrop = overlay.querySelector(".menu__backdrop");
  const body = menu.querySelector(".menu__body");
  const links = menu.querySelectorAll(".menu__link");
  if (!icon || !body)
    return;
  const mobileQuery = window.matchMedia("(max-width: 1200px)");
  let isOpen = false;
  const resetMenu = () => {
    isOpen = false;
    menu.classList.remove("menu--open");
    overlay.classList.remove("menu-overlay--open");
    icon.setAttribute("aria-expanded", "false");
    unlockBody();
  };
  const openMenu = () => {
    if (!mobileQuery.matches || isOpen)
      return;
    isOpen = true;
    menu.classList.add("menu--open");
    overlay.classList.add("menu-overlay--open");
    icon.setAttribute("aria-expanded", "true");
    lockBody();
  };
  const closeMenu = () => {
    if (!isOpen)
      return;
    resetMenu();
  };
  const toggleMenu = () => {
    if (!mobileQuery.matches)
      return;
    if (isOpen)
      closeMenu();
    else
      openMenu();
  };
  icon.addEventListener("click", toggleMenu);
  icon.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleMenu();
    }
  });
  backdrop == null ? void 0 : backdrop.addEventListener("click", closeMenu);
  links.forEach((link) => {
    link.addEventListener("click", () => {
      if (isOpen)
        closeMenu();
    });
  });
  mobileQuery.addEventListener("change", resetMenu);
  resetMenu();
}
initMenu();
const scriptRel = "modulepreload";
const assetsURL = function(dep) {
  return "/darling/" + dep;
};
const seen = {};
const __vitePreload = function preload(baseModule, deps, importerUrl) {
  if (!deps || deps.length === 0) {
    return baseModule();
  }
  const links = document.getElementsByTagName("link");
  return Promise.all(deps.map((dep) => {
    dep = assetsURL(dep);
    if (dep in seen)
      return;
    seen[dep] = true;
    const isCss = dep.endsWith(".css");
    const cssSelector = isCss ? '[rel="stylesheet"]' : "";
    const isBaseRelative = !!importerUrl;
    if (isBaseRelative) {
      for (let i = links.length - 1; i >= 0; i--) {
        const link2 = links[i];
        if (link2.href === dep && (!isCss || link2.rel === "stylesheet")) {
          return;
        }
      }
    } else if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) {
      return;
    }
    const link = document.createElement("link");
    link.rel = isCss ? "stylesheet" : scriptRel;
    if (!isCss) {
      link.as = "script";
      link.crossOrigin = "";
    }
    link.href = dep;
    document.head.appendChild(link);
    if (isCss) {
      return new Promise((res, rej) => {
        link.addEventListener("load", res);
        link.addEventListener("error", () => rej(new Error(`Unable to preload CSS for ${dep}`)));
      });
    }
  })).then(() => baseModule());
};
gsapWithCSS.registerPlugin(ScrollTrigger);
const HEADING_SELECTOR = [
  "main .section__inner",
  "main .advantages__inner",
  "main .quality__inner",
  "main .catalog-item__inner",
  "main .contacts__section",
  "main .skidka__title",
  "main .bestseller__subhead",
  "main .bestseller__head",
  "main .banner__title"
].join(", ");
const BLOCK_SELECTOR = [
  "main .advantages__content",
  "main .bestseller__list",
  "main .category__list",
  "main .image__img",
  "main .catalog-item__content",
  "main .skidka__value",
  "main .skidka__content",
  "main .quality__img",
  "main .quality__block",
  "main .banner__wrapper",
  "main .edge__list",
  "main .sertificate__slider",
  "main .reviews__list",
  "main .questions__list",
  "main .contacts__information",
  "main .contacts__img"
].join(", ");
const FOOTER_SELECTOR = [
  "section.footer .footer__info",
  "section.footer .footer__bot"
].join(", ");
let refreshTimer;
let scrollIdleTimer;
let isUserScrolling = false;
let hasPendingRefresh = false;
function connectLenisToScrollTrigger(lenis2) {
  if (!lenis2)
    return;
  lenis2.on("scroll", ScrollTrigger.update);
  gsapWithCSS.ticker.add((time) => {
    lenis2.raf(time * 1e3);
  });
  gsapWithCSS.ticker.lagSmoothing(0);
}
function completeRevealsIfPastTrigger() {
  ScrollTrigger.getAll().forEach((st) => {
    const animation = st.animation;
    if (!animation || animation.progress() > 0)
      return;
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
function scheduleScrollRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    hasPendingRefresh = true;
    if (isUserScrolling)
      return;
    runScrollRefresh();
  }, 150);
}
function revealOnScroll(element, options = {}) {
  const { y = 50, duration = 0.8, stagger = 0, start = "top 92%" } = options;
  gsapWithCSS.set(element, {
    opacity: 0,
    y,
    force3D: true
    // Включаем аппаратное ускорение
  });
  const animation = gsapWithCSS.to(element, {
    opacity: 1,
    y: 0,
    duration,
    stagger,
    ease: "power2.out",
    force3D: true
  });
  ScrollTrigger.create({
    trigger: element,
    start,
    once: true,
    invalidateOnRefresh: true,
    animation,
    onRefresh: function(self) {
      if (animation.progress() > 0)
        return;
      if (self.scroll() >= self.start) {
        animation.progress(1);
      }
    }
  });
  return animation;
}
function initHeroAnimation() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion)
    return;
  const hero = document.querySelector(".hero");
  if (!hero)
    return;
  gsapWithCSS.set(".hero .btn-primary", { opacity: 0, y: 20 });
  gsapWithCSS.set(".hero__title", { opacity: 0, y: 30 });
  gsapWithCSS.set(".hero__descr", { opacity: 0, y: 20 });
  gsapWithCSS.set(".hero__social", { opacity: 0, y: 20 });
  gsapWithCSS.set(".hero__item", { opacity: 0, y: 30 });
  gsapWithCSS.set(".header", { opacity: 0 });
  gsapWithCSS.set(".hero__bg-img", { opacity: 0, scale: 1.05 });
  const tl = gsapWithCSS.timeline({ defaults: { ease: "power2.out" } });
  tl.to(".header", { opacity: 1, duration: 0.6 }).to(".hero__bg-img", { opacity: 1, scale: 1, duration: 1 }, 0).to(".hero__title", { opacity: 1, y: 0, duration: 0.8 }, 0.2).to(".hero__descr", { opacity: 1, y: 0, duration: 0.6 }, "-=0.5").to(".hero__social", { opacity: 1, y: 0, duration: 0.6 }, "-=0.4").to(".hero__item", { opacity: 1, y: 0, duration: 0.6, stagger: 0.12 }, "-=0.3").to(".hero .btn-primary", { opacity: 1, y: 0, duration: 0.5, clearProps: "all" }, "-=0.2");
}
function initScrollAnimations() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion)
    return;
  const headings = document.querySelectorAll(HEADING_SELECTOR);
  const blocks = document.querySelectorAll(BLOCK_SELECTOR);
  const footerBlocks = document.querySelectorAll(FOOTER_SELECTOR);
  console.log("Found headings:", headings.length);
  console.log("Found blocks:", blocks.length);
  console.log("Found footer blocks:", footerBlocks.length);
  headings.forEach((heading) => {
    revealOnScroll(heading, { y: 40, duration: 0.7 });
  });
  blocks.forEach((block) => {
    revealOnScroll(block, { y: 60, duration: 0.9 });
  });
  footerBlocks.forEach((block) => {
    revealOnScroll(block, { y: 60, duration: 0.9, start: "top bottom" });
  });
  ScrollTrigger.refresh();
  completeRevealsIfPastTrigger();
  scheduleScrollRefresh();
}
function setupScrollRefresh() {
  var _a, _b;
  const markUserScrolling = () => {
    isUserScrolling = true;
    clearTimeout(scrollIdleTimer);
    scrollIdleTimer = window.setTimeout(() => {
      isUserScrolling = false;
      if (hasPendingRefresh)
        runScrollRefresh();
    }, 180);
  };
  window.addEventListener("load", scheduleScrollRefresh, { once: true });
  window.addEventListener("resize", scheduleScrollRefresh);
  window.addEventListener("scroll", markUserScrolling, { passive: true });
  (_b = (_a = document.fonts) == null ? void 0 : _a.ready) == null ? void 0 : _b.then(scheduleScrollRefresh);
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    if (img.complete)
      return;
    img.addEventListener("load", scheduleScrollRefresh, { once: true });
  });
}
function initQuestionsAccordion() {
  const items = document.querySelectorAll(".questions__item");
  if (!items.length)
    return;
  items.forEach((item) => {
    const head = item.querySelector(".questions__head");
    const answer = item.querySelector(".questions__answer");
    if (!head || !answer)
      return;
    head.addEventListener("click", () => {
      const isOpen = item.classList.contains("questions__item--open");
      items.forEach((other) => {
        if (other === item)
          return;
        other.classList.remove("questions__item--open");
        const otherHead = other.querySelector(".questions__head");
        const otherAnswer = other.querySelector(".questions__answer");
        otherHead == null ? void 0 : otherHead.setAttribute("aria-expanded", "false");
        otherAnswer == null ? void 0 : otherAnswer.setAttribute("aria-hidden", "true");
      });
      item.classList.toggle("questions__item--open", !isOpen);
      head.setAttribute("aria-expanded", String(!isOpen));
      answer.setAttribute("aria-hidden", String(isOpen));
    });
  });
}
function initSmoothScroll() {
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window || navigator.maxTouchPoints > 0;
  if (isTouchDevice) {
    return null;
  }
  const lenis2 = new Lenis({
    autoRaf: false,
    smoothWheel: true,
    syncTouch: false,
    lerp: 0.2,
    allowNestedScroll: true
  });
  connectLenisToScrollTrigger(lenis2);
  return lenis2;
}
function initPageNavigation(lenis2) {
  const links = document.querySelectorAll("[data-goto]");
  if (!links.length)
    return;
  links.forEach((link) => {
    link.addEventListener("click", (e) => {
      const selector = link.getAttribute("data-goto");
      if (!selector)
        return;
      const target = document.querySelector(selector);
      if (!target)
        return;
      e.preventDefault();
      if (lenis2) {
        lenis2.scrollTo(target, { duration: 1 });
        return;
      }
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}
async function initSwiper() {
  const slider = document.querySelector(".sertificate__slider");
  if (!slider)
    return;
  const [{ default: Swiper }] = await Promise.all([
    __vitePreload(() => import("./vendor.js").then((n) => n.s), true ? [] : void 0),
    __vitePreload(() => import("./vendor.js").then((n) => n.a), true ? [] : void 0)
  ]);
  new Swiper(".sertificate__slider", {
    slidesPerView: 1,
    spaceBetween: 10,
    breakpoints: {
      650: {
        slidesPerView: 1,
        spaceBetween: 20
      },
      976: {
        slidesPerView: 2,
        spaceBetween: 20
      },
      1250: {
        slidesPerView: 3,
        spaceBetween: 20
      }
    }
  });
}
function initCatalogItem() {
  const sections = document.querySelectorAll(".catalog-item");
  if (!sections.length)
    return;
  const desktopQuery = window.matchMedia("(min-width: 1025px)");
  sections.forEach((section) => {
    const list = section.querySelector(".catalog-item__list");
    const button = section.querySelector(".catalog-item__more");
    if (!list || !button)
      return;
    const items = list.querySelectorAll(".catalog-item__item");
    const getVisibleLimit = () => desktopQuery.matches ? 3 : 2;
    const resetExpanded = () => {
      section.classList.remove("catalog-item--expanded");
      button.textContent = "Смотреть всё";
    };
    const updateButton = () => {
      const hasHidden = items.length > getVisibleLimit();
      button.hidden = !hasHidden;
      if (!hasHidden) {
        resetExpanded();
      }
    };
    button.addEventListener("click", () => {
      const isExpanded = section.classList.toggle("catalog-item--expanded");
      button.textContent = isExpanded ? "Свернуть" : "Смотреть всё";
    });
    desktopQuery.addEventListener("change", () => {
      resetExpanded();
      updateButton();
    });
    updateButton();
  });
}
initHeroAnimation();
initQuestionsAccordion();
const lenis = initSmoothScroll();
initPageNavigation(lenis);
initCatalogItem();
initSwiper().finally(() => {
  setTimeout(() => {
    initScrollAnimations();
    setupScrollRefresh();
    scheduleScrollRefresh();
  }, 50);
});
