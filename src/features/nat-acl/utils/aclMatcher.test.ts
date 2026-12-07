import { describe, expect, it } from 'vitest';
import { evaluateAcl, matchesWildcard, type AclRule } from './aclMatcher';

const SAMPLE_ACL: readonly AclRule[] = [
  {
    seq: 10,
    action: 'deny',
    protocol: 'tcp',
    srcIp: '192.168.10.5',
    srcWildcard: '0.0.0.0',
    dstPort: 22,
    displayText: '10 deny tcp host 192.168.10.5 any eq 22',
  },
  {
    seq: 20,
    action: 'permit',
    protocol: 'tcp',
    srcIp: '192.168.10.0',
    srcWildcard: '0.0.0.255',
    dstPort: 22,
    displayText: '20 permit tcp 192.168.10.0 0.0.0.255 any eq 22',
  },
  {
    seq: 30,
    action: 'permit',
    protocol: 'tcp',
    srcIp: '0.0.0.0',
    srcWildcard: '255.255.255.255',
    dstPort: 443,
    displayText: '30 permit tcp any any eq 443',
  },
];

describe('ACL Top-Down Matcher & Wildcard Masks', () => {
  it('matches host and subnet wildcard masks accurately', () => {
    expect(matchesWildcard('192.168.10.5', '192.168.10.5', '0.0.0.0')).toBe(true);
    expect(matchesWildcard('192.168.10.6', '192.168.10.5', '0.0.0.0')).toBe(false);
    expect(matchesWildcard('192.168.10.99', '192.168.10.0', '0.0.0.255')).toBe(true);
  });

  it('stops at first match (seq 10 denies host .5 before seq 20 permits subnet)', () => {
    const res = evaluateAcl({ srcIp: '192.168.10.5', protocol: 'tcp', dstPort: 22 }, SAMPLE_ACL);
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.finalAction).toBe('deny');
    expect(res.matchedSeq).toBe(10);
    expect(res.trace.find((t) => t.seq === 20)?.checked).toBe(false);
  });

  it('hits implicit deny ip any any when no explicit rule matches', () => {
    const res = evaluateAcl({ srcIp: '10.0.0.5', protocol: 'udp', dstPort: 53 }, SAMPLE_ACL);
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.finalAction).toBe('deny');
    expect(res.matchedSeq).toBe('implicit');
  });
});
