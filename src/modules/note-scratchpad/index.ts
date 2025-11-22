import { PlatformApi } from '../../platform/PlatformApi';

const STORAGE_KEY = 'note';

export const ModuleEntry = (root: HTMLElement, api: PlatformApi): void => {
  root.innerHTML = '';
  const area = document.createElement('textarea');
  area.style.width = '100%';
  area.style.minHeight = '260px';
  area.placeholder = 'Write anything...';
  area.value = api.storage.get<string>(STORAGE_KEY) ?? '';

  const hint = document.createElement('p');
  hint.className = 'muted';
  hint.textContent = 'Auto-saves locally every keystroke.';

  area.addEventListener('input', () => {
    api.storage.set(STORAGE_KEY, area.value);
  });

  root.append(area, hint);
};

export default ModuleEntry;
