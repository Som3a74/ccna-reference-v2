import { describe, expect, it } from 'vitest';
import { evaluateRouteLookup, type RouteEntry } from './routeLookup';

const SAMPLE_TABLE: readonly RouteEntry[] = [
  { id: 'r1', code: 'S*', network: '0.0.0.0', prefixLength: 0, adminDistance: 1, metric: 0, nextHop: '203.0.113.1', outInterface: 'Gi0/0/0' },
  { id: 'r2', code: 'S', network: '10.1.0.0', prefixLength: 16, adminDistance: 1, metric: 0, nextHop: '192.168.1.2', outInterface: 'Gi0/0/1' },
  { id: 'r3', code: 'S', network: '10.1.1.0', prefixLength: 24, adminDistance: 1, metric: 0, nextHop: '192.168.2.2', outInterface: 'Gi0/0/2' },
  { id: 'r4', code: 'O', network: '10.1.1.48', prefixLength: 28, adminDistance: 110, metric: 20, nextHop: '192.168.3.2', outInterface: 'Gi0/0/3' },
];

describe('Routing Table Longest-Prefix Match Engine', () => {
  it('chooses /28 OSPF over /24 Static because Longest Prefix Match beats Administrative Distance', () => {
    const res = evaluateRouteLookup('10.1.1.50', SAMPLE_TABLE);
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.winner?.id).toBe('r4');
    expect(res.winner?.prefixLength).toBe(28);
  });

  it('falls back to /24 when IP is outside the /28 range', () => {
    const res = evaluateRouteLookup('10.1.1.100', SAMPLE_TABLE);
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.winner?.id).toBe('r3');
  });

  it('falls back to default route 0.0.0.0/0 when no specific route matches', () => {
    const res = evaluateRouteLookup('8.8.8.8', SAMPLE_TABLE);
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.winner?.id).toBe('r1');
  });
});
