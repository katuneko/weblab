import { PlatformApi } from '../../platform/PlatformApi';

type SolveResult =
  | { status: 'satisfiable'; assignment: Record<string, boolean> }
  | { status: 'unsatisfiable' };

const STORAGE_KEY = 'cnfInput';
const DEFAULT_INPUT = `# CNF format: space separated integers per line, 0/empty ignored
# Example: (a or not b) and (b or c)
1 -2
2 3`;

const parseCnf = (input: string): number[][] => {
  const clauses: number[][] = [];
  input
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .forEach((line) => {
      const clause = line
        .split(/\s+/)
        .map((part) => parseInt(part, 10))
        .filter((n) => !Number.isNaN(n));
      if (clause.length > 0) {
        clauses.push(clause);
      }
    });
  return clauses;
};

const bruteForceSolve = (clauses: number[][]): SolveResult => {
  const varCount = Math.max(...clauses.flat().map((v) => Math.abs(v)), 0);
  if (varCount === 0) {
    return { status: 'satisfiable', assignment: {} };
  }
  if (varCount > 12) {
    throw new Error('Too many variables for brute force (limit 12).');
  }
  const satisfies = (mask: number) =>
    clauses.every((clause) =>
      clause.some((lit) => {
        const val = Boolean(mask & (1 << (Math.abs(lit) - 1)));
        return lit > 0 ? val : !val;
      })
    );

  const maxMask = 1 << varCount;
  for (let mask = 0; mask < maxMask; mask += 1) {
    if (satisfies(mask)) {
      const assignment: Record<string, boolean> = {};
      for (let i = 1; i <= varCount; i += 1) {
        assignment[`x${i}`] = Boolean(mask & (1 << (i - 1)));
      }
      return { status: 'satisfiable', assignment };
    }
  }
  return { status: 'unsatisfiable' };
};

export const ModuleEntry = (root: HTMLElement, api: PlatformApi): void => {
  root.innerHTML = '';
  const stored = api.storage.get<string>(STORAGE_KEY) ?? DEFAULT_INPUT;

  const input = document.createElement('textarea');
  input.value = stored;
  input.style.width = '100%';
  input.style.minHeight = '160px';
  input.addEventListener('input', () => api.storage.set(STORAGE_KEY, input.value));

  const runButton = document.createElement('button');
  runButton.textContent = 'Solve';
  runButton.className = 'primary';

  const resultBox = document.createElement('div');
  resultBox.className = 'panel';

  const solve = () => {
    try {
      const clauses = parseCnf(input.value);
      const res = bruteForceSolve(clauses);
      if (res.status === 'satisfiable') {
        resultBox.textContent = `SAT ✓ assignment: ${JSON.stringify(res.assignment)}`;
      } else {
        resultBox.textContent = 'UNSAT ✕';
      }
      api.log('sat_solve', { status: res.status, clauses: clauses.length });
    } catch (err) {
      resultBox.textContent = err instanceof Error ? err.message : String(err);
      api.log('sat_error', err);
    }
  };

  runButton.addEventListener('click', solve);

  root.append(input, runButton, resultBox);
};

export default ModuleEntry;
