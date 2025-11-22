import { PlatformApi } from '../../platform/PlatformApi';

type CartridgeMeta = {
  id: string;
  title: string;
  tags?: string[];
  updatedAt: string;
  description?: string;
  playUrl?: string;
};

type StoredState = {
  selectedId?: string;
  notes?: Record<string, string>;
};

const cartridges: CartridgeMeta[] = [
  {
    id: 'starlit-patrol',
    title: 'Starlit Patrol',
    tags: ['shooter', 'space'],
    updatedAt: '2024-09-10',
    description: 'Tiny defender with punchy CRT palette.',
    playUrl: 'https://www.lexaloffle.com/bbs/?pid=0',
  },
  {
    id: 'tiny-sprinter',
    title: 'Tiny Sprinter',
    tags: ['runner', 'pico8'],
    updatedAt: '2024-08-02',
    description: 'One-button sprint practice with ghost times.',
  },
  {
    id: 'tic-ocean',
    title: 'TIC-80 Ocean',
    tags: ['tic80', 'chill'],
    updatedAt: '2024-07-14',
    description: 'Shader toy port to TIC-80 with ambient waves.',
    playUrl: 'https://tic80.com/play?cart=0',
  },
];

const STORAGE_KEY = 'consoleState';

const loadState = (api: PlatformApi): StoredState => api.storage.get<StoredState>(STORAGE_KEY) ?? {};
const saveState = (api: PlatformApi, state: StoredState) => api.storage.set(STORAGE_KEY, state);

const createCartridgeButton = (
  cart: CartridgeMeta,
  isActive: boolean,
  onClick: () => void
): HTMLButtonElement => {
  const btn = document.createElement('button');
  btn.className = 'ghost';
  if (isActive) {
    btn.classList.add('active');
  }
  btn.textContent = `${cart.title} (${cart.tags?.join(', ') ?? 'untagged'})`;
  btn.style.justifyContent = 'flex-start';
  btn.style.width = '100%';
  btn.addEventListener('click', onClick);
  return btn;
};

const renderDetail = (
  container: HTMLElement,
  api: PlatformApi,
  cart: CartridgeMeta,
  state: StoredState
): void => {
  container.innerHTML = '';
  const heading = document.createElement('h3');
  heading.textContent = cart.title;
  const meta = document.createElement('p');
  meta.className = 'muted';
  meta.textContent = `Updated ${cart.updatedAt} • ${cart.tags?.join(' / ') ?? 'no tags'}`;
  const desc = document.createElement('p');
  desc.textContent = cart.description ?? '';

  const link = cart.playUrl
    ? (() => {
        const a = document.createElement('a');
        a.href = cart.playUrl;
        a.target = '_blank';
        a.rel = 'noreferrer';
        a.textContent = 'Open player';
        return a;
      })()
    : null;

  const noteLabel = document.createElement('label');
  noteLabel.textContent = 'Notes';
  const noteArea = document.createElement('textarea');
  noteArea.value = state.notes?.[cart.id] ?? '';
  noteArea.style.minHeight = '120px';
  noteArea.addEventListener('input', () => {
    const notes = state.notes ?? {};
    notes[cart.id] = noteArea.value;
    state.notes = notes;
    saveState(api, state);
  });

  container.append(heading, meta, desc);
  if (link) {
    container.appendChild(link);
  }
  container.append(noteLabel, noteArea);
};

export const ModuleEntry = (root: HTMLElement, api: PlatformApi): void => {
  root.innerHTML = '';
  const layout = document.createElement('div');
  layout.style.display = 'grid';
  layout.style.gridTemplateColumns = '260px 1fr';
  layout.style.gap = '14px';

  const list = document.createElement('div');
  list.style.display = 'flex';
  list.style.flexDirection = 'column';
  list.style.gap = '8px';

  const detail = document.createElement('div');
  detail.style.background = 'rgba(17, 29, 46, 0.6)';
  detail.style.padding = '14px';
  detail.style.borderRadius = '12px';
  detail.style.border = '1px solid #1f2d44';

  const state = loadState(api);
  let selectedId = state.selectedId ?? cartridges[0]?.id;

  const select = (id: string) => {
    selectedId = id;
    state.selectedId = id;
    saveState(api, state);
    const cart = cartridges.find((c) => c.id === id);
    if (cart) {
      renderDetail(detail, api, cart, state);
    }
    Array.from(list.children).forEach((child, idx) => {
      child.classList.toggle('active', cartridges[idx]?.id === id);
    });
  };

  cartridges.forEach((cart) => {
    const btn = createCartridgeButton(cart, cart.id === selectedId, () => select(cart.id));
    list.appendChild(btn);
  });

  layout.append(list, detail);
  root.appendChild(layout);

  if (selectedId) {
    select(selectedId);
  }
};

export default ModuleEntry;
