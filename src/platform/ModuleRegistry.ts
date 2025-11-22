import { ModuleMeta } from './ModuleMeta';

const moduleJsonFiles = import.meta.glob('/src/modules/**/module.json', {
  eager: true,
});

const normalizeEntryPath = (jsonPath: string, entry: string): string => {
  const baseDir = jsonPath.slice(0, jsonPath.lastIndexOf('/') + 1);
  const sanitized = entry.startsWith('./') ? entry.slice(2) : entry;
  return `${baseDir}${sanitized}`;
};

const normalizeMeta = (path: string, mod: unknown): ModuleMeta => {
  const json = (mod as { default?: ModuleMeta }).default ?? (mod as ModuleMeta);
  if (!json.entry) {
    throw new Error(`module.json at ${path} is missing "entry"`);
  }
  return {
    ...json,
    entry: normalizeEntryPath(path, json.entry),
  };
};

const sortMetas = (items: ModuleMeta[]): ModuleMeta[] => {
  return [...items].sort((a, b) => {
    const orderA = a.order ?? 0;
    const orderB = b.order ?? 0;
    if (orderA !== orderB) {
      return orderA - orderB;
    }
    return a.title.localeCompare(b.title);
  });
};

const loadMetas = (): ModuleMeta[] => {
  const metas = Object.entries(moduleJsonFiles).map(([path, mod]) => normalizeMeta(path, mod));
  const seen = new Set<string>();
  metas.forEach((meta) => {
    if (seen.has(meta.id)) {
      // eslint-disable-next-line no-console
      console.warn(`Duplicate module id detected: ${meta.id}`);
    }
    seen.add(meta.id);
  });
  return sortMetas(metas);
};

export class ModuleRegistry {
  private readonly metas = loadMetas();

  getAll(): ModuleMeta[] {
    return this.metas;
  }

  getVisible(): ModuleMeta[] {
    return this.metas.filter((meta) => !meta.hidden);
  }

  findById(id: string): ModuleMeta | undefined {
    return this.metas.find((meta) => meta.id === id);
  }
}

export const moduleRegistry = new ModuleRegistry();
