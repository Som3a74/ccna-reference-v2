export interface Ipv6AnalysisResult {
  expanded: string;
  compressed: string;
  addressTypeEn: string;
  addressTypeAr: string;
}

export interface Eui64Result {
  normalizedMac: string;
  withFffe: string;
  flippedByteBefore: string;
  flippedByteAfter: string;
  interfaceId: string;
  linkLocalAddress: string;
}

export function expandIpv6(input: string): string | null {
  const cleaned = input.trim().toLowerCase();
  if (!cleaned) return null;

  const doubleColonParts = cleaned.split('::');
  if (doubleColonParts.length > 2) return null;

  let hextets: string[];
  if (doubleColonParts.length === 2) {
    const left = doubleColonParts[0] ? doubleColonParts[0].split(':') : [];
    const right = doubleColonParts[1] ? doubleColonParts[1].split(':') : [];
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    hextets = [...left, ...Array<string>(missing).fill('0'), ...right];
  } else {
    hextets = cleaned.split(':');
    if (hextets.length !== 8) return null;
  }

  const padded: string[] = [];
  for (const h of hextets) {
    if (!/^[0-9a-f]{1,4}$/.test(h)) return null;
    padded.push(h.padStart(4, '0'));
  }
  return padded.join(':');
}

export function compressIpv6Rfc5952(expanded: string): string {
  const groups = expanded.split(':').map((g) => g.replace(/^0+/, '') || '0');

  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;

  for (let i = 0; i < groups.length; i += 1) {
    if (groups[i] === '0') {
      if (curStart === -1) curStart = i;
      curLen += 1;
      if (curLen > bestLen) {
        bestStart = curStart;
        bestLen = curLen;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }

  // RFC 5952 Section 4.2.2: Do NOT shorten a single 16-bit 0 field
  if (bestLen < 2) {
    return groups.join(':');
  }

  const left = groups.slice(0, bestStart).join(':');
  const right = groups.slice(bestStart + bestLen).join(':');
  return `${left}::${right}`;
}

export function classifyIpv6(expanded: string): { en: string; ar: string } {
  if (expanded === '0000:0000:0000:0000:0000:0000:0000:0000') {
    return { en: 'Unspecified (::/128)', ar: 'عنوان غير محدد (Unspecified)' };
  }
  if (expanded === '0000:0000:0000:0000:0000:0000:0000:0001') {
    return { en: 'Loopback (::1/128)', ar: 'عنوان الاسترجاع المحلي (Loopback)' };
  }

  const firstHextet = parseInt(expanded.slice(0, 4), 16);
  if ((firstHextet & 0xff00) === 0xff00) {
    return { en: 'Multicast (ff00::/8)', ar: 'بث متعدد (Multicast)' };
  }
  if ((firstHextet & 0xffc0) === 0xfe80) {
    return { en: 'Link-Local Unicast (fe80::/10)', ar: 'عنوان محلي للوصلة (Link-Local Unicast)' };
  }
  if ((firstHextet & 0xfe00) === 0xfc00) {
    return { en: 'Unique Local Unicast (fc00::/7)', ar: 'عنوان محلي فريد خاص (Unique Local — ULA)' };
  }
  if ((firstHextet & 0xe000) === 0x2000) {
    return { en: 'Global Unicast (2000::/3)', ar: 'عنوان عالمي فريد (Global Unicast — GUA)' };
  }

  return { en: 'Reserved / Other IPv6 Range', ar: 'نطاق IPv6 محجوز أو آخر' };
}

export function analyzeIpv6(input: string): Ipv6AnalysisResult | { error: string } {
  const expanded = expandIpv6(input);
  if (!expanded) {
    return { error: 'عنوان IPv6 غير صالح. مثال: 2001:0db8:0000:0000:0000:ff00:0042:8329' };
  }

  const compressed = compressIpv6Rfc5952(expanded);
  const typeInfo = classifyIpv6(expanded);

  return {
    expanded,
    compressed,
    addressTypeEn: typeInfo.en,
    addressTypeAr: typeInfo.ar,
  };
}

export function macToModifiedEui64(macInput: string): Eui64Result | { error: string } {
  const hexOnly = macInput.trim().toLowerCase().replace(/[:.-]/g, '');
  if (!/^[0-9a-f]{12}$/.test(hexOnly)) {
    return { error: 'عنوان MAC غير صالح. مثال: 00:1a:2b:3c:4d:5e أو 001a.2b3c.4d5e' };
  }

  const bytes: number[] = [];
  for (let i = 0; i < 12; i += 2) {
    bytes.push(parseInt(hexOnly.slice(i, i + 2), 16));
  }

  const normalizedMac = bytes.map((b) => b.toString(16).padStart(2, '0')).join(':');
  const firstByteFlipped = bytes[0] ^ 0x02; // Flip 7th (U/L) bit

  const euiBytes = [
    firstByteFlipped,
    bytes[1],
    bytes[2],
    0xff,
    0xfe,
    bytes[3],
    bytes[4],
    bytes[5],
  ];

  const hexPairs = euiBytes.map((b) => b.toString(16).padStart(2, '0'));
  const interfaceId = [
    `${hexPairs[0]}${hexPairs[1]}`,
    `${hexPairs[2]}${hexPairs[3]}`,
    `${hexPairs[4]}${hexPairs[5]}`,
    `${hexPairs[6]}${hexPairs[7]}`,
  ].join(':');

  const withFffe = `${hexOnly.slice(0, 6)}fffe${hexOnly.slice(6)}`;
  const linkLocalFull = `fe80:0000:0000:0000:${interfaceId}`;

  return {
    normalizedMac,
    withFffe,
    flippedByteBefore: bytes[0].toString(2).padStart(8, '0'),
    flippedByteAfter: firstByteFlipped.toString(2).padStart(8, '0'),
    interfaceId,
    linkLocalAddress: compressIpv6Rfc5952(linkLocalFull),
  };
}
