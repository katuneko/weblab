import { PlatformApi } from './PlatformApi';
import { ModuleMeta } from './ModuleMeta';

export type ModuleEntry = (root: HTMLElement, api: PlatformApi) => void | Promise<void>;

const pickEntry = (mod: unknown): ModuleEntry => {
  const maybeModule = mod as Record<string, unknown>;
  const candidates = [
    maybeModule?.default,
    (maybeModule?.ModuleEntry as unknown) ?? null,
    (maybeModule?.mount as unknown) ?? null,
  ];
  const entry = candidates.find((c) => typeof c === 'function') as ModuleEntry | undefined;
  if (!entry) {
    throw new Error('Module entry not found');
  }
  return entry;
};

export const loadModuleEntry = async (meta: ModuleMeta): Promise<ModuleEntry> => {
  const mod = await import(/* @vite-ignore */ meta.entry);
  return pickEntry(mod);
};
