import {
  parseIpv4ToUint32,
  prefixToMaskUint32,
} from '@/features/subnetting/utils/subnetCalculator';

export interface RouteEntry {
  id: string;
  code: 'C' | 'L' | 'S' | 'S*' | 'O' | 'D';
  network: string;
  prefixLength: number;
  adminDistance: number;
  metric: number;
  nextHop: string;
  outInterface: string;
}

export interface RouteEvaluation {
  route: RouteEntry;
  isMatch: boolean;
  isWinner: boolean;
}

export interface RouteLookupResult {
  destinationIp: string;
  winner: RouteEntry | null;
  evaluations: RouteEvaluation[];
  reasonAr: string;
}

export function evaluateRouteLookup(
  destinationIp: string,
  routes: readonly RouteEntry[]
): RouteLookupResult | { error: string } {
  const destUint32 = parseIpv4ToUint32(destinationIp);
  if (destUint32 === null) {
    return { error: 'عنوان IP الوجهة غير صالح. مثال صحيح: 10.1.1.50' };
  }

  const matchedRoutes: RouteEntry[] = [];
  for (const route of routes) {
    const netUint32 = parseIpv4ToUint32(route.network);
    if (netUint32 === null) continue;
    const mask = prefixToMaskUint32(route.prefixLength);
    if (((destUint32 & mask) >>> 0) === ((netUint32 & mask) >>> 0)) {
      matchedRoutes.push(route);
    }
  }

  matchedRoutes.sort((a, b) => {
    if (a.prefixLength !== b.prefixLength) {
      return b.prefixLength - a.prefixLength; // Longest prefix match FIRST
    }
    if (a.adminDistance !== b.adminDistance) {
      return a.adminDistance - b.adminDistance; // Lowest AD SECOND
    }
    return a.metric - b.metric; // Lowest Metric THIRD
  });

  const winner = matchedRoutes[0] ?? null;
  const evaluations: RouteEvaluation[] = routes.map((route) => {
    const isMatch = matchedRoutes.some((m) => m.id === route.id);
    return {
      route,
      isMatch,
      isWinner: winner !== null && winner.id === route.id,
    };
  });

  let reasonAr: string;
  if (!winner) {
    reasonAr =
      'لا يوجد أي مسار مطابق (ولا حتى مسار افتراضي 0.0.0.0/0)، لذلك يُسقط الموجّه الحزمة ويُرسل ICMP Destination Unreachable.';
  } else if (winner.prefixLength === 0) {
    reasonAr = `لم يطابق أي مسار محدد، فاستخدم الموجّه بوابة الملاذ الأخير (Gateway of Last Resort: 0.0.0.0/0) عبر ${winner.nextHop}.`;
  } else {
    reasonAr = `فاز المسار ${winner.network}/${winner.prefixLength} (${winner.code}، AD=${winner.adminDistance}، Metric=${winner.metric}) لأنه يملك أطول بادئة مطابقة (Longest Prefix Match: /${winner.prefixLength}) نحو ${winner.nextHop}.`;
  }

  return {
    destinationIp: destinationIp.trim(),
    winner,
    evaluations,
    reasonAr,
  };
}
