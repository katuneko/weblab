import { PlatformApi } from '../../platform/PlatformApi';

type TheoremStatus = 'todo' | 'in_progress' | 'done';

type Theorem = {
  id: string;
  title: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  status: TheoremStatus;
  description: string;
  leanSnippet?: string;
  filePath?: string;
};

const DEFAULT_THEOREMS: Theorem[] = [
  {
    id: 'nat-add-comm',
    title: 'nat.add_comm',
    difficulty: 1,
    status: 'done',
    description: 'Commutativity of addition, warmup lemma.',
    leanSnippet: 'theorem nat_add_comm (a b : ℕ) : a + b = b + a := by exact add_comm _ _',
  },
  {
    id: 'list-reverse',
    title: 'list.reverse_reverse',
    difficulty: 2,
    status: 'in_progress',
    description: 'Reverse of reverse yields original list.',
    filePath: 'LeanScratch/ListReverse.lean',
  },
  {
    id: 'graph-path',
    title: 'graph.path_unique',
    difficulty: 3,
    status: 'todo',
    description: 'Uniqueness of shortest path in acyclic graphs.',
  },
];

const STORAGE_KEY = 'theorems';

const loadTheorems = (api: PlatformApi): Theorem[] =>
  api.storage.get<Theorem[]>(STORAGE_KEY) ?? DEFAULT_THEOREMS;

const saveTheorems = (api: PlatformApi, theorems: Theorem[]) => api.storage.set(STORAGE_KEY, theorems);

export const ModuleEntry = (root: HTMLElement, api: PlatformApi): void => {
  root.innerHTML = '';

  let theorems = loadTheorems(api);
  let selected = theorems[0]?.id ?? null;

  const list = document.createElement('table');
  list.style.width = '100%';
  list.createTHead().innerHTML = '<tr><th>Id</th><th>Title</th><th>Status</th><th>★</th></tr>';
  const body = document.createElement('tbody');
  list.appendChild(body);

  const detail = document.createElement('div');
  detail.className = 'panel';

  const renderDetail = (thm: Theorem) => {
    detail.innerHTML = '';
    const h3 = document.createElement('h3');
    h3.textContent = thm.title;
    const meta = document.createElement('p');
    meta.className = 'muted';
    meta.textContent = `Difficulty ${thm.difficulty} • Status ${thm.status}`;
    const desc = document.createElement('p');
    desc.textContent = thm.description;
    detail.append(h3, meta, desc);
    if (thm.leanSnippet) {
      const pre = document.createElement('pre');
      pre.textContent = thm.leanSnippet;
      detail.appendChild(pre);
    }
    if (thm.filePath) {
      const small = document.createElement('p');
      small.className = 'muted';
      small.textContent = `File: ${thm.filePath}`;
      detail.appendChild(small);
    }
  };

  const renderRows = () => {
    body.innerHTML = '';
    theorems.forEach((thm) => {
      const row = document.createElement('tr');
      if (thm.id === selected) row.classList.add('active');
      const idCell = document.createElement('td');
      idCell.textContent = thm.id;
      const titleCell = document.createElement('td');
      titleCell.textContent = thm.title;
      const statusCell = document.createElement('td');
      const select = document.createElement('select');
      (['todo', 'in_progress', 'done'] as TheoremStatus[]).forEach((s) => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        if (s === thm.status) opt.selected = true;
        select.appendChild(opt);
      });
      select.addEventListener('change', () => {
        thm.status = select.value as TheoremStatus;
        saveTheorems(api, theorems);
        api.log('theorem_status', { id: thm.id, status: thm.status });
        renderRows();
        if (thm.id === selected) {
          renderDetail(thm);
        }
      });
      statusCell.appendChild(select);
      const diff = document.createElement('td');
      diff.textContent = '★'.repeat(thm.difficulty);
      row.append(idCell, titleCell, statusCell, diff);
      row.addEventListener('click', () => {
        selected = thm.id;
        renderDetail(thm);
        renderRows();
      });
      body.appendChild(row);
    });
  };

  const layout = document.createElement('div');
  layout.style.display = 'grid';
  layout.style.gridTemplateColumns = '1fr 1fr';
  layout.style.gap = '12px';

  layout.append(list, detail);
  root.appendChild(layout);

  if (theorems.length > 0) {
    renderDetail(theorems[0]);
  }
  renderRows();
};

export default ModuleEntry;
