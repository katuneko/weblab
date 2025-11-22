import { clearChildren, h } from '../../shared/dom';

type ErrorDeps = {
  message: string;
  onBackHome: () => void;
};

export const renderErrorPage = (root: HTMLElement, deps: ErrorDeps): void => {
  clearChildren(root);
  const box = h('div', { className: 'error-page' });
  box.append(h('h2', { text: 'Something went wrong' }), h('p', { text: deps.message }));
  const back = h('button', { className: 'primary', text: 'Back to home' });
  back.addEventListener('click', deps.onBackHome);
  box.appendChild(back);
  root.appendChild(box);
};
