// Shared by the English and Finnish static pages and the offline review.
(() => {
  const fi = () => document.documentElement.lang === 'fi';
  const label = open => fi() ? (open ? 'Sulje valikko' : 'Avaa valikko') : (open ? 'Close navigation' : 'Open navigation');
  const menu = () => ({button: document.querySelector('.menu-toggle'), nav: document.getElementById('primary-nav')});
  const mobile = matchMedia('(max-width: 790px)');
  let wasMobile = mobile.matches;
  let lastFocused = null;
  const closeMenu = () => {
    const {button,nav} = menu();
    if (!nav || !button) return;
    nav.classList.remove('open');
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-label',label(false));
  };
  // Match sequential focus order to the responsive layout. The mobile nav is
  // absolutely positioned, so moving it after the toggle changes no layout.
  const syncNavOrder = () => {
    const {button,nav} = menu();
    const switcher = document.querySelector('[data-language-switch]');
    if (!nav || !button || !switcher) return;
    const active = document.activeElement;
    // A media-query change can hide the focused node before its change event.
    // Recover that focus only across a breakpoint, not after an ordinary blur.
    const focused = wasMobile !== mobile.matches && active === document.body
      ? lastFocused : active;
    const navHadFocus = nav.contains(focused);
    wasMobile = mobile.matches;
    if (mobile.matches) {
      if (button.nextElementSibling !== nav) button.after(nav);
      closeMenu();
      if (navHadFocus) button.focus();
    } else {
      if (nav.nextElementSibling !== switcher) switcher.before(nav);
      closeMenu();
      if (navHadFocus) focused.focus();
      else if (focused === button) nav.querySelector('a')?.focus();
    }
  };
  document.addEventListener('click', event => {
    const {button,nav} = menu();
    if (button && nav && event.target.closest('.menu-toggle')) {
      const open = nav.classList.toggle('open');
      button.setAttribute('aria-expanded',String(open));
      button.setAttribute('aria-label',label(open));
    }
    if (event.target.closest('#primary-nav a')) closeMenu();
    // In the multipage build, preserve a meaningful section anchor when changing languages.
    const switcher = event.target.closest('[data-language-switch]');
    if (switcher && !switcher.getAttribute('href').startsWith('#') &&
        location.hash && document.getElementById(location.hash.slice(1))) {
      switcher.href = switcher.getAttribute('href').split('#')[0] + location.hash;
    }
  });
  document.addEventListener('keydown', event => {
    const {button,nav}=menu();
    if(event.key==='Escape' && nav?.classList.contains('open')) {closeMenu(); button.focus();}
  });
  // Close the disclosure when keyboard focus leaves it, so its overlay
  // cannot cover the next focused page link. Don't steal that new focus.
  document.addEventListener('focusout', event => {
    if (!event.relatedTarget && wasMobile === mobile.matches) lastFocused = null;
  });
  document.addEventListener('focusin', event => {
    lastFocused = event.target;
    const {button,nav} = menu();
    if (nav?.classList.contains('open') && event.target !== button &&
        !nav.contains(event.target)) closeMenu();
  });
  mobile.addEventListener('change', syncNavOrder);

  function initialise() {
    syncNavOrder();
    document.querySelectorAll('.year').forEach(el => {el.textContent = new Date().getFullYear();});
  }
  document.addEventListener('website:render',initialise);
  initialise();
})();
