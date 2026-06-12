function lockBody() {
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  document.documentElement.style.setProperty('--scrollbar-width', `${scrollbarWidth}px`);
  document.body.classList.add('_lock', '_menu-open');
}

function unlockBody() {
  document.body.classList.remove('_lock', '_menu-open');
}

function initMenu() {
  const menu = document.querySelector('.menu');
  const overlay = document.querySelector('.menu-overlay');
  if (!menu || !overlay) return;

  document.body.appendChild(overlay);

  const icon = menu.querySelector('.menu__icon');
  const backdrop = overlay.querySelector('.menu__backdrop');
  const body = menu.querySelector('.menu__body');
  const links = menu.querySelectorAll('.menu__link');

  if (!icon || !body) return;

  const mobileQuery = window.matchMedia('(max-width: 1200px)');
  let isOpen = false;

  const resetMenu = () => {
    isOpen = false;
    menu.classList.remove('menu--open');
    overlay.classList.remove('menu-overlay--open');
    icon.setAttribute('aria-expanded', 'false');
    unlockBody();
  };

  const openMenu = () => {
    if (!mobileQuery.matches || isOpen) return;

    isOpen = true;
    menu.classList.add('menu--open');
    overlay.classList.add('menu-overlay--open');
    icon.setAttribute('aria-expanded', 'true');
    lockBody();
  };

  const closeMenu = () => {
    if (!isOpen) return;
    resetMenu();
  };

  const toggleMenu = () => {
    if (!mobileQuery.matches) return;
    if (isOpen) closeMenu();
    else openMenu();
  };

  icon.addEventListener('click', toggleMenu);
  icon.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleMenu();
    }
  });

  backdrop?.addEventListener('click', closeMenu);

  links.forEach((link) => {
    link.addEventListener('click', () => {
      if (isOpen) closeMenu();
    });
  });

  mobileQuery.addEventListener('change', resetMenu);
  resetMenu();
}

initMenu();
