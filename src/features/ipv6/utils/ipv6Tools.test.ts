import { describe, expect, it } from 'vitest';
import { analyzeIpv6, macToModifiedEui64 } from './ipv6Tools';

describe('IPv6 RFC 5952 Compressor, Classifier & EUI-64 Calculator', () => {
  it('compresses IPv6 per RFC 5952 and does not shorten a single zero hextet', () => {
    const res1 = analyzeIpv6('2001:0db8:0000:0000:0000:ff00:0042:8329');
    expect('error' in res1).toBe(false);
    if ('error' in res1) return;
    expect(res1.compressed).toBe('2001:db8::ff00:42:8329');
    expect(res1.addressTypeEn).toContain('Global Unicast');

    const resSingleZero = analyzeIpv6('2001:0db8:0000:0001:0001:0001:0001:0001');
    expect('error' in resSingleZero).toBe(false);
    if ('error' in resSingleZero) return;
    expect(resSingleZero.compressed).toBe('2001:db8:0:1:1:1:1:1');
  });

  it('classifies Link-Local, Unique Local, Multicast, and Loopback addresses', () => {
    const ll = analyzeIpv6('fe80::1');
    const ula = analyzeIpv6('fd12:3456:789a::1');
    const mc = analyzeIpv6('ff02::1');
    const lo = analyzeIpv6('::1');

    if (!('error' in ll)) expect(ll.addressTypeEn).toContain('Link-Local');
    if (!('error' in ula)) expect(ula.addressTypeEn).toContain('Unique Local');
    if (!('error' in mc)) expect(mc.addressTypeEn).toContain('Multicast');
    if (!('error' in lo)) expect(lo.addressTypeEn).toContain('Loopback');
  });

  it('computes Modified EUI-64 by inserting FFFE and flipping the 7th U/L bit', () => {
    const res = macToModifiedEui64('00:1a:2b:3c:4d:5e');
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.interfaceId).toBe('021a:2bff:fe3c:4d5e');
    expect(res.linkLocalAddress).toBe('fe80::21a:2bff:fe3c:4d5e');
  });
});
