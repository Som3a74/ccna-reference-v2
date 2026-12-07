import { parseIpv4ToUint32 } from '@/features/subnetting/utils/subnetCalculator';

export type AclAction = 'permit' | 'deny';
export type AclProtocol = 'ip' | 'tcp' | 'udp' | 'icmp';

export interface AclRule {
  seq: number;
  action: AclAction;
  protocol: AclProtocol;
  srcIp: string;
  srcWildcard: string;
  dstPort?: number;
  displayText: string;
}

export interface TestPacket {
  srcIp: string;
  protocol: Exclude<AclProtocol, 'ip'>;
  dstPort?: number;
}

export interface AclStepTrace {
  seq: number | 'implicit';
  displayText: string;
  checked: boolean;
  matched: boolean;
  action: AclAction;
}

export interface AclEvaluationResult {
  finalAction: AclAction;
  matchedSeq: number | 'implicit';
  trace: AclStepTrace[];
}

export function matchesWildcard(
  ipStr: string,
  ruleIpStr: string,
  wildcardStr: string
): boolean {
  const ip = parseIpv4ToUint32(ipStr);
  const ruleIp = parseIpv4ToUint32(ruleIpStr);
  const wildcard = parseIpv4ToUint32(wildcardStr);
  if (ip === null || ruleIp === null || wildcard === null) {
    return false;
  }
  const careMask = (~wildcard) >>> 0;
  return ((ip & careMask) >>> 0) === ((ruleIp & careMask) >>> 0);
}

export function evaluateAcl(
  packet: TestPacket,
  rules: readonly AclRule[]
): AclEvaluationResult | { error: string } {
  if (parseIpv4ToUint32(packet.srcIp) === null) {
    return { error: 'عنوان IP المصدر غير صالح.' };
  }

  const trace: AclStepTrace[] = [];
  let matchedAction: AclAction | null = null;
  let matchedSeq: number | 'implicit' = 'implicit';

  for (const rule of rules) {
    if (matchedAction !== null) {
      trace.push({
        seq: rule.seq,
        displayText: rule.displayText,
        checked: false,
        matched: false,
        action: rule.action,
      });
      continue;
    }

    const protoOk = rule.protocol === 'ip' || rule.protocol === packet.protocol;
    const ipOk = matchesWildcard(packet.srcIp, rule.srcIp, rule.srcWildcard);
    const portOk = rule.dstPort === undefined || rule.dstPort === packet.dstPort;
    const isMatch = protoOk && ipOk && portOk;

    trace.push({
      seq: rule.seq,
      displayText: rule.displayText,
      checked: true,
      matched: isMatch,
      action: rule.action,
    });

    if (isMatch) {
      matchedAction = rule.action;
      matchedSeq = rule.seq;
    }
  }

  const implicitHit = matchedAction === null;
  trace.push({
    seq: 'implicit',
    displayText: 'deny ip any any (Implicit Deny)',
    checked: implicitHit,
    matched: implicitHit,
    action: 'deny',
  });

  return {
    finalAction: matchedAction ?? 'deny',
    matchedSeq,
    trace,
  };
}
