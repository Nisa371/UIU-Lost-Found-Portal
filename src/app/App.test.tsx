import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { parseApiMode } from '@/config/env';

describe('App smoke test', () => {
  it('renders the UIU Lost & Found Portal heading and mock mode indicator', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /UIU Lost & Found Portal/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/API Mode:\s*mock/i)).toBeInTheDocument();
  });
});

describe('parseApiMode', () => {
  it('defaults to mock for undefined, empty, or unrecognized values', () => {
    expect(parseApiMode(undefined)).toBe('mock');
    expect(parseApiMode('')).toBe('mock');
    expect(parseApiMode('staging')).toBe('mock');
  });

  it('returns live when explicitly configured as live', () => {
    expect(parseApiMode('live')).toBe('live');
    expect(parseApiMode('LIVE')).toBe('live');
    expect(parseApiMode('  live  ')).toBe('live');
  });
});
