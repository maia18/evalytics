const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  navigation?.classList.toggle('is-open', open);
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    if (link.hash === '#recursos' || link.hash === '#sobre') {
      navigation.querySelectorAll('.nav-links a').forEach((item) => item.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'page');
    }
    menuButton?.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  });
});

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

function updateActiveNavigation() {
  const path = window.location.pathname;
  const hash = window.location.hash;
  const links = document.querySelectorAll('.site-nav a, .page-nav a');

  links.forEach((link) => {
    const href = link.getAttribute('href');
    const selected = (path === '/' && href === hash && ['#recursos', '#sobre'].includes(hash))
      || (path !== '/' && href === path);
    if (selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('hashchange', updateActiveNavigation);
window.addEventListener('DOMContentLoaded', updateActiveNavigation);
updateActiveNavigation();
