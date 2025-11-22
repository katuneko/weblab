type ElementOptions<K extends keyof HTMLElementTagNameMap> = {
  className?: string;
  text?: string;
  attrs?: Partial<Record<string, string>>;
  children?: (HTMLElement | Text)[];
};

export const h = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: ElementOptions<K> = {}
): HTMLElementTagNameMap[K] => {
  const el = document.createElement(tag);
  if (options.className) {
    el.className = options.className;
  }
  if (options.text) {
    el.textContent = options.text;
  }
  if (options.attrs) {
    Object.entries(options.attrs).forEach(([key, value]) => {
      if (value !== undefined) {
        el.setAttribute(key, value);
      }
    });
  }
  options.children?.forEach((child) => el.appendChild(child));
  return el;
};

export const clearChildren = (el: HTMLElement): void => {
  while (el.firstChild) {
    el.removeChild(el.firstChild);
  }
};
