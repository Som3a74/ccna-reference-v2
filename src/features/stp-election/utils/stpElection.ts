export type SwitchId = 'SW1' | 'SW2' | 'SW3';
export type PortRole = 'DP' | 'RP' | 'ALT';

export interface StpSwitchConfig {
  id: SwitchId;
  priority: number;
  mac: string;
}

export interface StpLinkCosts {
  sw1Sw2: number;
  sw1Sw3: number;
  sw2Sw3: number;
}

export interface StpElectionResult {
  rootBridgeId: SwitchId;
  rootPathCost: Record<SwitchId, number>;
  portRoles: {
    sw1ToSw2: PortRole;
    sw2ToSw1: PortRole;
    sw1ToSw3: PortRole;
    sw3ToSw1: PortRole;
    sw2ToSw3: PortRole;
    sw3ToSw2: PortRole;
  };
}

function compareBridgeId(a: StpSwitchConfig, b: StpSwitchConfig): number {
  if (a.priority !== b.priority) {
    return a.priority - b.priority;
  }
  return a.mac.localeCompare(b.mac);
}

export function computeStpElection(
  switches: readonly [StpSwitchConfig, StpSwitchConfig, StpSwitchConfig],
  costs: StpLinkCosts
): StpElectionResult {
  const byId: Record<SwitchId, StpSwitchConfig> = {
    SW1: switches.find((s) => s.id === 'SW1')!,
    SW2: switches.find((s) => s.id === 'SW2')!,
    SW3: switches.find((s) => s.id === 'SW3')!,
  };

  const sorted = [...switches].sort(compareBridgeId);
  const rootId = sorted[0].id;

  const getCost = (a: SwitchId, b: SwitchId): number => {
    const pair = [a, b].sort().join('-');
    if (pair === 'SW1-SW2') return costs.sw1Sw2;
    if (pair === 'SW1-SW3') return costs.sw1Sw3;
    return costs.sw2Sw3;
  };

  const nonRoots = (['SW1', 'SW2', 'SW3'] as SwitchId[]).filter((id) => id !== rootId);
  const [nA, nB] = nonRoots;

  const directA = getCost(rootId, nA);
  const viaBA = getCost(rootId, nB) + getCost(nB, nA);
  const directB = getCost(rootId, nB);
  const viaAB = getCost(rootId, nA) + getCost(nA, nB);

  const rootPathCost: Record<SwitchId, number> = {
    [rootId]: 0,
    [nA]: Math.min(directA, viaBA),
    [nB]: Math.min(directB, viaAB),
  } as Record<SwitchId, number>;

  const roles = new Map<string, PortRole>();
  const setRole = (from: SwitchId, to: SwitchId, role: PortRole) => {
    roles.set(`${from}->${to}`, role);
  };

  // All ports on the Root Bridge are Designated Ports (DP)
  setRole(rootId, nA, 'DP');
  setRole(rootId, nB, 'DP');

  // Root Port selection for nA
  const nAUsesDirect =
    directA < viaBA ||
    (directA === viaBA && compareBridgeId(byId[rootId], byId[nB]) < 0);
  if (nAUsesDirect) {
    setRole(nA, rootId, 'RP');
  } else {
    setRole(nA, nB, 'RP');
    setRole(nA, rootId, 'ALT');
  }

  // Root Port selection for nB
  const nBUsesDirect =
    directB < viaAB ||
    (directB === viaAB && compareBridgeId(byId[rootId], byId[nA]) < 0);
  if (nBUsesDirect) {
    setRole(nB, rootId, 'RP');
  } else {
    setRole(nB, nA, 'RP');
    setRole(nB, rootId, 'ALT');
  }

  // Shared segment between nA and nB: elect 1 DP, other is ALT (unless already RP)
  const nAWinsSegment =
    rootPathCost[nA] < rootPathCost[nB] ||
    (rootPathCost[nA] === rootPathCost[nB] && compareBridgeId(byId[nA], byId[nB]) < 0);

  if (!roles.has(`${nA}->${nB}`)) {
    setRole(nA, nB, nAWinsSegment ? 'DP' : 'ALT');
  }
  if (!roles.has(`${nB}->${nA}`)) {
    setRole(nB, nA, nAWinsSegment ? 'ALT' : 'DP');
  }

  return {
    rootBridgeId: rootId,
    rootPathCost,
    portRoles: {
      sw1ToSw2: roles.get('SW1->SW2') ?? 'DP',
      sw2ToSw1: roles.get('SW2->SW1') ?? 'RP',
      sw1ToSw3: roles.get('SW1->SW3') ?? 'DP',
      sw3ToSw1: roles.get('SW3->SW1') ?? 'RP',
      sw2ToSw3: roles.get('SW2->SW3') ?? 'DP',
      sw3ToSw2: roles.get('SW3->SW2') ?? 'ALT',
    },
  };
}
