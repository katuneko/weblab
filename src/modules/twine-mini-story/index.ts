import { PlatformApi } from '../../platform/PlatformApi';

type Passage = {
  id: string;
  title: string;
  body: string;
  choices: { text: string; target: string }[];
};

const passages: Record<string, Passage> = {
  intro: {
    id: 'intro',
    title: 'The Lab at Midnight',
    body: 'You slip into the lab after hours. Monitors hum, and a lone cartridge waits on the desk.',
    choices: [
      { text: 'Inspect the cartridge', target: 'cartridge' },
      { text: 'Boot the workstation', target: 'workstation' },
    ],
  },
  cartridge: {
    id: 'cartridge',
    title: 'Cartridge',
    body: 'The label reads: "Ocean Bloom". Someone scribbled coordinates on the back.',
    choices: [
      { text: 'Take notes and continue', target: 'workstation' },
      { text: 'Pocket it and leave', target: 'exit' },
    ],
  },
  workstation: {
    id: 'workstation',
    title: 'Workstation',
    body: 'A build script is open. Logs hint at a shader compilation race. The cursor blinks, awaiting commands.',
    choices: [
      { text: 'Run the build', target: 'build' },
      { text: 'Abort and step outside', target: 'exit' },
    ],
  },
  build: {
    id: 'build',
    title: 'Build',
    body: 'Fans spin up. The monitor fills with teal ripples—success. A new module pops into the registry.',
    choices: [{ text: 'Wrap up for tonight', target: 'exit' }],
  },
  exit: {
    id: 'exit',
    title: 'Exit',
    body: 'You lock up, the cartridge in hand. Tomorrow, the lab will bloom with new experiments.',
    choices: [{ text: 'Restart story', target: 'intro' }],
  },
};

const STORAGE_KEY = 'twineProgress';

export const ModuleEntry = (root: HTMLElement, api: PlatformApi): void => {
  root.innerHTML = '';
  const saved = api.storage.get<string>(STORAGE_KEY) ?? 'intro';
  let current = passages[saved] ? saved : 'intro';

  const titleEl = document.createElement('h3');
  const bodyEl = document.createElement('p');
  const choicesEl = document.createElement('div');
  choicesEl.className = 'lab-control-panel';

  const renderPassage = (id: string) => {
    const passage = passages[id];
    if (!passage) return;
    current = id;
    api.storage.set(STORAGE_KEY, id);
    titleEl.textContent = passage.title;
    bodyEl.textContent = passage.body;
    choicesEl.innerHTML = '';
    passage.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.textContent = choice.text;
      btn.addEventListener('click', () => renderPassage(choice.target));
      choicesEl.appendChild(btn);
    });
  };

  const resetButton = document.createElement('button');
  resetButton.textContent = 'Restart';
  resetButton.className = 'ghost';
  resetButton.addEventListener('click', () => renderPassage('intro'));

  root.append(titleEl, bodyEl, choicesEl, resetButton);
  renderPassage(current);
};

export default ModuleEntry;
