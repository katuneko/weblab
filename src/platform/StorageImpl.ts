import { PlatformStorage } from './PlatformApi';

const buildKey = (moduleId: string, key: string): string => `${moduleId}:${key}`;

export class LocalStorageImpl implements PlatformStorage {
  constructor(private readonly moduleId: string) {}

  get<T = unknown>(key: string): T | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    const raw = localStorage.getItem(buildKey(this.moduleId, key));
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  set<T = unknown>(key: string, value: T): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.setItem(buildKey(this.moduleId, key), JSON.stringify(value));
  }

  remove(key: string): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.removeItem(buildKey(this.moduleId, key));
  }
}
