import { h, clearChildren } from '../../shared/dom';

type HomePageDeps = {
  onNavigateModules: () => void;
};

export const renderHomePage = (root: HTMLElement, deps: HomePageDeps): void => {
  clearChildren(root);
  const hero = h('section', { className: 'hero' });
  const title = h('h1', { text: 'KTNK Lab' });
  const subtitle = h('p', {
    text: 'A single home for shaders, tools, proof notes, Twine stories, console cartridges, and tiny games.',
  });
  const buttonRow = h('div', { className: 'hero-actions' });
  const modulesButton = h('button', { className: 'primary', text: 'View Modules' });
  modulesButton.addEventListener('click', (ev) => {
    ev.preventDefault();
    deps.onNavigateModules();
  });

  buttonRow.appendChild(modulesButton);
  hero.append(title, subtitle, buttonRow);

  const blurb = h('section', { className: 'panel' });
  blurb.append(
    h('h2', { text: 'What is inside?' }),
    h('ul', {
      className: 'feature-list',
      children: [
        h('li', { text: 'Shader experiments with WebGL previews and code storage.' }),
        h('li', { text: 'Tools for SAT modeling, DSLs, and other small utilities.' }),
        h('li', { text: 'Twine stories, fantasy console cartridges, proof logs, and mini games.' }),
      ],
    })
  );

  root.append(hero, blurb);
};
