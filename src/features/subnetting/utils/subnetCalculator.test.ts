import { describe, expect, it } from 'vitest';
import { calculateIpv4Subnet } from './subnetCalculator';

describe('IPv4 Subnet Calculator', () => {
  it('calculates a standard /24 subnet accurately', () => {
    const res = calculateIpv4Subnet('192.168.10.45', 24);
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.networkAddress).toBe('192.168.10.0');
    expect(res.broadcastAddress).toBe('192.168.10.255');
    expect(res.subnetMask).toBe('255.255.255.0');
    expect(res.wildcardMask).toBe('0.0.0.255');
    expect(res.firstUsableHost).toBe('192.168.10.1');
    expect(res.lastUsableHost).toBe('192.168.10.254');
    expect(res.usableHosts).toBe(254);
    expect(res.isPrivateRfc1918).toBe(true);
  });

  it('calculates a /26 VLSM subnet accurately', () => {
    const res = calculateIpv4Subnet('10.20.30.135', 26);
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.networkAddress).toBe('10.20.30.128');
    expect(res.broadcastAddress).toBe('10.20.30.191');
    expect(res.subnetMask).toBe('255.255.255.192');
    expect(res.wildcardMask).toBe('0.0.0.63');
    expect(res.firstUsableHost).toBe('10.20.30.129');
    expect(res.lastUsableHost).toBe('10.20.30.190');
    expect(res.usableHosts).toBe(62);
  });

  it('handles RFC 3021 /31 point-to-point links with 2 usable hosts', () => {
    const res = calculateIpv4Subnet('172.16.0.1', 31);
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.networkAddress).toBe('172.16.0.0');
    expect(res.broadcastAddress).toBe('172.16.0.1');
    expect(res.firstUsableHost).toBe('172.16.0.0');
    expect(res.lastUsableHost).toBe('172.16.0.1');
    expect(res.usableHosts).toBe(2);
    expect(res.isPrivateRfc1918).toBe(true);
  });

  it('handles /32 host routes', () => {
    const res = calculateIpv4Subnet('8.8.8.8', 32);
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.usableHosts).toBe(1);
    expect(res.firstUsableHost).toBe('8.8.8.8');
    expect(res.lastUsableHost).toBe('8.8.8.8');
    expect(res.isPrivateRfc1918).toBe(false);
  });

  it('rejects invalid IPv4 addresses and out-of-range prefixes', () => {
    expect('error' in calculateIpv4Subnet('256.1.1.1', 24)).toBe(true);
    expect('error' in calculateIpv4Subnet('192.168.1', 24)).toBe(true);
    expect('error' in calculateIpv4Subnet('192.168.1.1', 33)).toBe(true);
  });
});
