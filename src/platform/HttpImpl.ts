import { PlatformHttpApi } from './PlatformApi';

const handleResponse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    throw new Error(`HTTP error ${res.status}`);
  }
  return (await res.json()) as T;
};

export const createHttpApi = (basePath = '/api'): PlatformHttpApi => {
  return {
    async get<T = unknown>(path: string) {
      const res = await fetch(`${basePath}${path}`, { method: 'GET' });
      return handleResponse<T>(res);
    },
    async post<T = unknown>(path: string, body: unknown) {
      const res = await fetch(`${basePath}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      return handleResponse<T>(res);
    },
  };
};
