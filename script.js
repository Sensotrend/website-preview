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

  // Draft-only form. The site does not store or transmit contact details.
  document.addEventListener('submit', event => {
    const form=event.target;
    if(form.id!=='contact-form') return;
    event.preventDefault();
    const data=new FormData(form);
    const message=String(data.get('message')||'').trim();
    if(!message) {
      form.elements.message.setCustomValidity(fi()?'Kirjoita viesti.':'Please enter a message.');
      form.elements.message.reportValidity();return;
    }
    const name=String(data.get('name')||'').trim();
    const email=String(data.get('email')||'').trim();
    const details=[name?(fi()?'Nimi: ':'Name: ')+name:'',email?(fi()?'Vastausosoite: ':'Reply email: ')+email:''].filter(Boolean).join('\n');
    const body=message+(details?'\n\n'+details:'');
    location.href='mailto:info@sensotrend.com?subject='+encodeURIComponent(fi()?'Viesti Sensotrendille':'Message to Sensotrend')+'&body='+encodeURIComponent(body);
  });
  document.addEventListener('input',event=> {
    if(event.target.matches('#contact-form textarea'))event.target.setCustomValidity('');
  });
  function initialise() {
    closeMenu();
    document.querySelectorAll('.year').forEach(el => {el.textContent = new Date().getFullYear();});
    document.querySelectorAll('#contact-form input,#contact-form textarea,#contact-form button').forEach(el=>{el.disabled=false;});
  }
  document.addEventListener('website:render',initialise);
  initialise();
})();
