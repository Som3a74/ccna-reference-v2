export interface SubnetCalculationResult {
  ipAddress: string;
  prefixLength: number;
  subnetMask: string;
  wildcardMask: string;
  networkAddress: string;
  broadcastAddress: string;
  firstUsableHost: string;
  lastUsableHost: string;
  totalAddresses: number;
  usableHosts: number;
  isPrivateRfc1918: boolean;
  privateRangeLabel: string | null;
  ipBinaryOctets: readonly string[];
  maskBinaryOctets: readonly string[];
  networkBinaryOctets: readonly string[];
  specialNoteAr: string | null;
}

export function parseIpv4ToUint32(ip: string): number | null {
  const trimmed = ip.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 4) return null;

  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet < 0 || octet > 255) return null;
    result = ((result << 8) | octet) >>> 0;
  }
  return result;
}

export function uint32ToIpv4(value: number): string {
  const unsigned = value >>> 0;
  return [
    (unsigned >>> 24) & 255,
    (unsigned >>> 16) & 255,
    (unsigned >>> 8) & 255,
    unsigned & 255,
  ].join('.');
}

export function uint32ToBinaryOctets(value: number): string[] {
  const bits = (value >>> 0).toString(2).padStart(32, '0');
  return [
    bits.slice(0, 8),
    bits.slice(8, 16),
    bits.slice(16, 24),
    bits.slice(24, 32),
  ];
}

export function prefixToMaskUint32(prefixLength: number): number {
  if (prefixLength <= 0) return 0;
  if (prefixLength >= 32) return 0xffffffff >>> 0;
  return (0xffffffff << (32 - prefixLength)) >>> 0;
}

export function detectRfc1918Private(ipUint32: number): string | null {
  const firstOctet = (ipUint32 >>> 24) & 255;
  const secondOctet = (ipUint32 >>> 16) & 255;

  if (firstOctet === 10) return '10.0.0.0/8 (RFC 1918)';
  if (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) {
    return '172.16.0.0/12 (RFC 1918)';
  }
  if (firstOctet === 192 && secondOctet === 168) {
    return '192.168.0.0/16 (RFC 1918)';
  }
  return null;
}

export function calculateIpv4Subnet(
  ipInput: string,
  prefixLength: number
): SubnetCalculationResult | { error: string } {
  const ipUint32 = parseIpv4ToUint32(ipInput);
  if (ipUint32 === null) {
    return { error: 'عنوان IPv4 غير صالح. استخدم صيغة مثل 192.168.10.45' };
  }

  if (!Number.isInteger(prefixLength) || prefixLength < 0 || prefixLength > 32) {
    return { error: 'طول البادئة (Prefix) يجب أن يكون عدداً صحيحاً بين 0 و 32.' };
  }

  const maskUint32 = prefixToMaskUint32(prefixLength);
  const wildcardUint32 = (~maskUint32) >>> 0;
  const networkUint32 = (ipUint32 & maskUint32) >>> 0;
  const broadcastUint32 = (networkUint32 | wildcardUint32) >>> 0;
  const totalAddresses = Math.pow(2, 32 - prefixLength);

  let usableHosts: number;
  let firstUsableHost: string;
  let lastUsableHost: string;
  let specialNoteAr: string | null = null;

  if (prefixLength === 32) {
    usableHosts = 1;
    firstUsableHost = uint32ToIpv4(networkUint32);
    lastUsableHost = uint32ToIpv4(networkUint32);
    specialNoteAr = 'مسار مضيف واحد (/32 Host Route) — يُستخدم عادةً لواجهات Loopback أو التوجيه المحدد.';
  } else if (prefixLength === 31) {
    usableHosts = 2;
    firstUsableHost = uint32ToIpv4(networkUint32);
    lastUsableHost = uint32ToIpv4(broadcastUint32);
    specialNoteAr =
      'شبكة /31 لوصلات نقطة إلى نقطة (RFC 3021): يُستخدم العنوانان كلاهما كمضيفين دون عنوان شبكة أو بث منفصل.';
  } else {
    usableHosts = Math.max(0, totalAddresses - 2);
    firstUsableHost = uint32ToIpv4((networkUint32 + 1) >>> 0);
    lastUsableHost = uint32ToIpv4((broadcastUint32 - 1) >>> 0);
  }

  const privateRangeLabel = detectRfc1918Private(ipUint32);

  return {
    ipAddress: uint32ToIpv4(ipUint32),
    prefixLength,
    subnetMask: uint32ToIpv4(maskUint32),
    wildcardMask: uint32ToIpv4(wildcardUint32),
    networkAddress: uint32ToIpv4(networkUint32),
    broadcastAddress: uint32ToIpv4(broadcastUint32),
    firstUsableHost,
    lastUsableHost,
    totalAddresses,
    usableHosts,
    isPrivateRfc1918: privateRangeLabel !== null,
    privateRangeLabel,
    ipBinaryOctets: uint32ToBinaryOctets(ipUint32),
    maskBinaryOctets: uint32ToBinaryOctets(maskUint32),
    networkBinaryOctets: uint32ToBinaryOctets(networkUint32),
    specialNoteAr,
  };
}
