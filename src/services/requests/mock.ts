/**
 * Requests kept on the device (via the storage service), so the prototype works offline
 * and requests survive an app restart.
 */
import { StorageKeys, type StorageService } from '../storage/types';
import type { PlaceRequest, RequestsService } from './types';

function parse(raw: string | null): PlaceRequest[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? (value as PlaceRequest[]) : [];
  } catch {
    return [];
  }
}

export function createMockRequests(
  storage: StorageService,
  now: () => Date = () => new Date()
): RequestsService {
  const load = async () => parse(await storage.getItem(StorageKeys.requests));

  return {
    mode: 'mock',
    async list() {
      const all = await load();
      return [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async get(id) {
      return (await load()).find((r) => r.id === id) ?? null;
    },
    async create(input) {
      if (input.stepCount <= 0) throw new Error('A request needs at least one step');
      const created = now();
      const request: PlaceRequest = {
        ...input,
        id: `req-${created.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: created.toISOString(),
      };
      const all = await load();
      await storage.setItem(StorageKeys.requests, JSON.stringify([...all, request]));
      return request;
    },
  };
}
