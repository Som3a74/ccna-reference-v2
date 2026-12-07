import { parseIpv4ToUint32 } from '@/features/subnetting/utils/subnetCalculator';

export type OspfRole = 'DR' | 'BDR' | 'DROTHER';

export interface OspfRouterInput {
  name: string;
  routerId: string;
  priority: number;
}

export interface OspfRouterElectionResult extends OspfRouterInput {
  role: OspfRole;
}

export function electOspfDrBdr(
  routers: readonly OspfRouterInput[]
): OspfRouterElectionResult[] {
  const eligible = routers
    .filter((r) => r.priority > 0)
    .sort((a, b) => {
      if (a.priority !== b.priority) {
        return b.priority - a.priority;
      }
      const ridA = parseIpv4ToUint32(a.routerId) ?? 0;
      const ridB = parseIpv4ToUint32(b.routerId) ?? 0;
      return ridB - ridA;
    });

  const drName = eligible[0]?.name ?? null;
  const bdrName = eligible[1]?.name ?? null;

  return routers.map((router) => {
    let role: OspfRole = 'DROTHER';
    if (router.name === drName) role = 'DR';
    else if (router.name === bdrName) role = 'BDR';
    return { ...router, role };
  });
}
