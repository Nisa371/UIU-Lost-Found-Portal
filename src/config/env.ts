export type ApiMode = 'mock' | 'live';

export function parseApiMode(value?: string): ApiMode {
  return value?.trim().toLowerCase() === 'live' ? 'live' : 'mock';
}

const apiMode = parseApiMode(import.meta.env.VITE_API_MODE);
const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8000/api/v1'
).replace(/\/+$/, '');

export const env = {
  apiMode,
  apiBaseUrl,
  isMockMode: apiMode === 'mock',
} as const;
