// Shared by the English and Finnish static pages and the offline review.
(() => {
  const fi = () => document.documentElement.lang === 'fi';
  const label = open => fi() ? (open ? 'Sulje valikko' : 'Avaa valikko') : (open ? 'Close navigation' : 'Open navigation');
  const menu = () => ({button: document.querySelector('.menu-toggle'), nav: document.getElementById('primary-nav')});
  const closeMenu = () => {
    const {button,nav} = menu();
    if (!nav || !button) return;
    nav.classList.remove('open');
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-label',label(false));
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
  matchMedia('(min-width: 791px)').addEventListener('change', event => {if(event.matches) closeMenu();});

  function initialise() {
    closeMenu();
    document.querySelectorAll('.year').forEach(el => {el.textContent = new Date().getFullYear();});
  }
  document.addEventListener('website:render',initialise);
  initialise();
})();
