import { PlatformApi } from '../../platform/PlatformApi';

type GameState = {
  streak: number;
  best: number;
};

const STORAGE_KEY = 'orbGame';

const loadState = (api: PlatformApi): GameState => api.storage.get<GameState>(STORAGE_KEY) ?? { streak: 0, best: 0 };
const saveState = (api: PlatformApi, state: GameState) => api.storage.set(STORAGE_KEY, state);

export const ModuleEntry = (root: HTMLElement, api: PlatformApi): void => {
  root.innerHTML = '';
  const canvas = api.ui.createCanvas2D(root);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const panel = api.ui.createControlPanel(root);
  const scoreLabel = document.createElement('span');
  const bestLabel = document.createElement('span');
  const resetButton = document.createElement('button');
  resetButton.textContent = 'Reset';
  resetButton.addEventListener('click', () => {
    state.streak = 0;
    saveState(api, state);
    spawn();
    render();
  });
  panel.append(scoreLabel, bestLabel, resetButton);

  const state = loadState(api);

  let orb = { x: 0, y: 0, r: 30 };

  const spawn = () => {
    orb = {
      x: 40 + Math.random() * (canvas.width - 80),
      y: 40 + Math.random() * (canvas.height - 80),
      r: 24 + Math.random() * 12,
    };
  };

  const render = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0d1b2a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const gradient = ctx.createRadialGradient(orb.x - 10, orb.y - 10, 4, orb.x, orb.y, orb.r);
    gradient.addColorStop(0, '#82d1ff');
    gradient.addColorStop(1, '#0f5d8c');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#eef3f9';
    ctx.font = '16px "Fira Sans", sans-serif';
    ctx.fillText(`Streak ${state.streak}`, 12, 24);
    ctx.fillText(`Best ${state.best}`, 12, 46);

    scoreLabel.textContent = `Streak: ${state.streak}`;
    bestLabel.textContent = `Best: ${state.best}`;
  };

  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((ev.clientY - rect.top) / rect.height) * canvas.height;
    const dist = Math.hypot(x - orb.x, y - orb.y);
    if (dist <= orb.r) {
      state.streak += 1;
      state.best = Math.max(state.best, state.streak);
      api.log('orb_hit', { streak: state.streak });
      spawn();
    } else {
      state.streak = 0;
      api.log('orb_miss');
    }
    saveState(api, state);
    render();
  });

  spawn();
  render();
};

export default ModuleEntry;
