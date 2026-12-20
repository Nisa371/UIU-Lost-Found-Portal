import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildQueryString,
  clearAccessToken,
  httpRequest,
  setAccessToken,
  setOnUnauthorizedHandler,
} from '@/services/api/httpClient';
import { ApiError } from '@/types';

describe('buildQueryString', () => {
  it('omits empty, null, undefined, and ALL values', () => {
    const qs = buildQueryString({
      page: 2,
      limit: 12,
      search: 'wallet',
      type: 'ALL',
      status: '',
      location: undefined,
      categoryId: null,
    });

    expect(qs).toBe('?page=2&limit=12&search=wallet');
  });

  it('returns empty string when no active params exist', () => {
    expect(buildQueryString({ type: 'ALL', search: '' })).toBe('');
    expect(buildQueryString(undefined)).toBe('');
  });
});

describe('httpRequest', () => {
  beforeEach(() => {
    clearAccessToken();
    setOnUnauthorizedHandler(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearAccessToken();
    setOnUnauthorizedHandler(null);
  });

  it('attaches Bearer token and parses JSON response', async () => {
    setAccessToken('jwt-abc-123');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 'itm_1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const data = await httpRequest<{ id: string }>('/items/itm_1');
    expect(data).toEqual({ id: 'itm_1' });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Headers;
    expect(headers.get('Authorization')).toBe('Bearer jwt-abc-123');
  });

  it('handles 204 No Content responses cleanly', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
    );

    const result = await httpRequest<void>('/items/itm_1', { method: 'DELETE' });
    expect(result).toBeUndefined();
  });

  it('normalizes backend error envelopes into ApiError with fieldErrors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid fields',
              fieldErrors: { location: 'Location is required.' },
              traceId: 'trace_42',
            },
          }),
          { status: 422 },
        ),
      ),
    );

    await expect(httpRequest('/items', { method: 'POST', body: {} })).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Invalid fields',
      fieldErrors: { location: 'Location is required.' },
      traceId: 'trace_42',
    });
  });

  it('invokes unauthorized handler on 401 responses', async () => {
    const onUnauthorized = vi.fn();
    setOnUnauthorizedHandler(onUnauthorized);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Expired' } }),
          { status: 401 },
        ),
      ),
    );

    await expect(httpRequest('/auth/me')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('converts network errors into ApiError with NETWORK_ERROR code', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(httpRequest('/items')).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });
});
