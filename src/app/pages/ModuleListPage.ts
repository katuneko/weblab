import { ModuleMeta } from '../../platform/ModuleMeta';
import { clearChildren, h } from '../../shared/dom';

type ModuleListDeps = {
  modules: ModuleMeta[];
  onSelect: (id: string) => void;
};

const renderCard = (meta: ModuleMeta, onSelect: (id: string) => void): HTMLElement => {
  const card = h('article', { className: 'module-card' });
  const header = h('div', { className: 'module-card__header' });
  const title = h('h3', { text: meta.title });
  const badge = h('span', { className: 'badge', text: meta.type });
  header.append(title, badge);

  const desc = h('p', { className: 'module-card__desc', text: meta.description ?? 'No description' });
  const tags = h('div', { className: 'tag-row' });
  (meta.tags ?? []).forEach((tag) => {
    const tagEl = h('span', { className: 'tag', text: tag });
    tags.appendChild(tagEl);
  });

  const open = h('button', { className: 'ghost', text: 'Open' });
  open.addEventListener('click', () => onSelect(meta.id));

  card.append(header, desc, tags, open);
  return card;
};

export const renderModuleListPage = (root: HTMLElement, deps: ModuleListDeps): void => {
  clearChildren(root);
  const titleRow = h('div', { className: 'section-header' });
  titleRow.append(h('h2', { text: 'Modules' }));

  const types = Array.from(new Set(deps.modules.map((m) => m.type)));
  const filter = h('select');
  filter.append(h('option', { attrs: { value: 'all' }, text: 'All types' }));
  types.forEach((type) => {
    filter.append(h('option', { attrs: { value: type }, text: type }));
  });
  const filterWrapper = h('div', { className: 'filter-row' });
  filterWrapper.append(h('label', { text: 'Filter by type' }), filter);
  titleRow.append(filterWrapper);

  const list = h('div', { className: 'module-grid' });

  const renderList = (type: string) => {
    clearChildren(list);
    deps.modules
      .filter((meta) => type === 'all' || meta.type === type)
      .forEach((meta) => list.appendChild(renderCard(meta, deps.onSelect)));
  };

  filter.addEventListener('change', () => {
    renderList(filter.value);
  });

  renderList('all');
  root.append(titleRow, list);
};
