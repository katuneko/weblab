import { h } from '../shared/dom';

type NavTarget = 'home' | 'modules';

export type ViewRoot = {
  pageRoot: HTMLElement;
  setActive(target: NavTarget): void;
};

export const createViewRoot = (
  appRoot: HTMLElement,
  onNavigate: (target: NavTarget) => void
): ViewRoot => {
  const header = h('header', { className: 'app-header' });
  const title = h('div', { className: 'app-title', text: 'KTNK Lab' });
  const nav = h('nav', { className: 'app-nav' });

  const homeLink = h('a', {
    className: 'nav-link',
    text: 'Home',
    attrs: { href: '#/' },
  });
  homeLink.addEventListener('click', (ev) => {
    ev.preventDefault();
    onNavigate('home');
  });

  const modulesLink = h('a', {
    className: 'nav-link',
    text: 'Modules',
    attrs: { href: '#/modules' },
  });
  modulesLink.addEventListener('click', (ev) => {
    ev.preventDefault();
    onNavigate('modules');
  });

  nav.append(homeLink, modulesLink);
  header.append(title, nav);

  const main = h('main', { className: 'app-main' });
  const pageRoot = h('div', { className: 'page-root' });
  main.appendChild(pageRoot);

  appRoot.append(header, main);

  const setActive = (target: NavTarget) => {
    homeLink.classList.toggle('active', target === 'home');
    modulesLink.classList.toggle('active', target === 'modules');
  };

  return { pageRoot, setActive };
};
