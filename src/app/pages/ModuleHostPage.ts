import { createPlatformApi } from '../../platform/PlatformApiFactory';
import { loadModuleEntry } from '../../platform/ModuleLoader';
import { ModuleMeta } from '../../platform/ModuleMeta';
import { clearChildren, h } from '../../shared/dom';

type ModuleHostDeps = {
  meta: ModuleMeta;
  onBack: () => void;
};

export const renderModuleHostPage = async (root: HTMLElement, deps: ModuleHostDeps): Promise<void> => {
  clearChildren(root);

  const header = h('div', { className: 'module-host__header' });
  const back = h('button', { className: 'ghost', text: 'Back to list' });
  back.addEventListener('click', deps.onBack);
  const title = h('div', { className: 'module-host__title', text: deps.meta.title });
  const badge = h('span', { className: 'badge', text: deps.meta.type });
  const desc = h('p', { className: 'module-host__desc', text: deps.meta.description ?? '' });
  header.append(back, title, badge);

  const status = h('div', { className: 'module-host__status', text: 'Loading module…' });
  const moduleRoot = h('div', { className: 'module-host__body' });

  root.append(header, desc, status, moduleRoot);

  try {
    const entry = await loadModuleEntry(deps.meta);
    const api = createPlatformApi(deps.meta.id);
    status.textContent = '';
    await entry(moduleRoot, api);
  } catch (err) {
    status.textContent = 'Failed to load module.';
    const errorBox = h('div', { className: 'error-box' });
    errorBox.textContent = err instanceof Error ? err.message : String(err);
    moduleRoot.appendChild(errorBox);
  }
};
