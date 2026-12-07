export interface OsiLayerInfo {
  number: 7 | 6 | 5 | 4 | 3 | 2 | 1;
  nameEn: string;
  nameAr: string;
  pdu: string;
  pduColorVar: string;
  functionAr: string;
  protocols: readonly string[];
  devicesAr: string;
  addressingAr: string;
  tcpIpLayerId: TcpIpLayerId;
  x200Clause: string;
}

export type TcpIpLayerId = 'application' | 'transport' | 'internet' | 'link';

export interface TcpIpLayerInfo {
  id: TcpIpLayerId;
  nameEn: string;
  nameAr: string;
  rfc1122Name: string;
  mappedOsiLayers: readonly number[];
  summaryAr: string;
}

export const OSI_LAYERS: readonly OsiLayerInfo[] = [
  {
    number: 7,
    nameEn: 'Application',
    nameAr: 'التطبيقات',
    pdu: 'Data',
    pduColorVar: 'var(--ccna-pdu-data)',
    functionAr: 'توفّر واجهة وبروتوكولات الشبكة مباشرةً لتطبيقات المستخدم والخدمات الشبكية.',
    protocols: ['HTTP', 'DNS', 'DHCP', 'SSH', 'SNMP', 'SMTP'],
    devicesAr: 'الأجهزة الطرفية (Hosts) والخوادم وجدران الحماية المتقدمة (NGFW)',
    addressingAr: 'أسماء النطاقات (DNS) ومعرّفات التطبيقات والخدمات',
    tcpIpLayerId: 'application',
    x200Clause: 'ITU-T X.200 Clause 7.1',
  },
  {
    number: 6,
    nameEn: 'Presentation',
    nameAr: 'العرض',
    pdu: 'Data',
    pduColorVar: 'var(--ccna-pdu-data)',
    functionAr: 'تُعنى بتنسيق البيانات والترميز (Encoding) والضغط ومفاهيم التشفير وفك التشفير.',
    protocols: ['TLS/SSL (مفاهيم التشفير)', 'UTF-8 / ASCII', 'JSON / ASN.1'],
    devicesAr: 'الأجهزة الطرفية (Hosts) والخوادم',
    addressingAr: 'لا تستخدم عنونة شبكية مستقلة (تتعامل مع تمثيل البيانات)',
    tcpIpLayerId: 'application',
    x200Clause: 'ITU-T X.200 Clause 7.2',
  },
  {
    number: 5,
    nameEn: 'Session',
    nameAr: 'الجلسة',
    pdu: 'Data',
    pduColorVar: 'var(--ccna-pdu-data)',
    functionAr: 'تُنشئ جلسات الاتصال بين التطبيقات وتديرها وتنسّق الحوار وتُنهيها.',
    protocols: ['NetBIOS', 'RPC', 'SIP (إدارة الجلسات)'],
    devicesAr: 'الأجهزة الطرفية (Hosts) والخوادم',
    addressingAr: 'معرّفات الجلسات (Session IDs)',
    tcpIpLayerId: 'application',
    x200Clause: 'ITU-T X.200 Clause 7.3',
  },
  {
    number: 4,
    nameEn: 'Transport',
    nameAr: 'النقل',
    pdu: 'Segment (TCP) / Datagram (UDP)',
    pduColorVar: 'var(--ccna-pdu-segment)',
    functionAr: 'تُجزّئ البيانات وتنقلها من طرف إلى طرف مع إدارة المنافذ (Ports) والموثوقية والتحكم بالتدفق.',
    protocols: ['TCP', 'UDP'],
    devicesAr: 'الأجهزة الطرفية (Hosts) وجدران الحماية ذات الحالة (Stateful Firewalls)',
    addressingAr: 'أرقام المنافذ (Source & Destination Port Numbers)',
    tcpIpLayerId: 'transport',
    x200Clause: 'ITU-T X.200 Clause 7.4',
  },
  {
    number: 3,
    nameEn: 'Network',
    nameAr: 'الشبكة',
    pdu: 'Packet',
    pduColorVar: 'var(--ccna-pdu-packet)',
    functionAr: 'تتولى العنونة المنطقية وتحديد أفضل مسار وتوجيه الحزم بين الشبكات المختلفة.',
    protocols: ['IPv4', 'IPv6', 'ICMP'],
    devicesAr: 'الموجّهات (Routers) ومبدّلات الطبقة الثالثة (Layer 3 Switches)',
    addressingAr: 'العناوين المنطقية (IPv4 / IPv6 Addresses)',
    tcpIpLayerId: 'internet',
    x200Clause: 'ITU-T X.200 Clause 7.5',
  },
  {
    number: 2,
    nameEn: 'Data Link',
    nameAr: 'ربط البيانات',
    pdu: 'Frame',
    pduColorVar: 'var(--ccna-pdu-frame)',
    functionAr: 'تنقل الإطارات عبر الوصلة المحلية، وتدير الوصول إلى الوسط واكتشاف الأخطاء عبر FCS.',
    protocols: ['Ethernet (IEEE 802.3)', 'Wi-Fi (IEEE 802.11)', 'IEEE 802.1Q'],
    devicesAr: 'المبدّلات (Layer 2 Switches) ونقاط الوصول (Access Points) وبطاقات الشبكة (NICs)',
    addressingAr: 'العناوين الفيزيائية (MAC Addresses — 48-bit)',
    tcpIpLayerId: 'link',
    x200Clause: 'ITU-T X.200 Clause 7.6',
  },
  {
    number: 1,
    nameEn: 'Physical',
    nameAr: 'الفيزيائية',
    pdu: 'Bits',
    pduColorVar: 'var(--ccna-pdu-bits)',
    functionAr: 'تحوّل الإطارات إلى إشارات كهربائية أو ضوئية أو لاسلكية وتنقل البتات عبر الوسائط.',
    protocols: ['1000BASE-T', '10GBASE-SR/LR', 'IEEE 802.3 PHY', 'IEEE 802.11 PHY'],
    devicesAr: 'الكابلات النحاسية والألياف البصرية، بطاقات الشبكة (NICs)، المكررات و Hubs',
    addressingAr: 'لا توجد عنونة (إشارات وبتات خام 0 و 1 فقط)',
    tcpIpLayerId: 'link',
    x200Clause: 'ITU-T X.200 Clause 7.7',
  },
];

export const TCPIP_LAYERS: readonly TcpIpLayerInfo[] = [
  {
    id: 'application',
    nameEn: 'Application',
    nameAr: 'التطبيقات',
    rfc1122Name: 'Application Layer (RFC 1122)',
    mappedOsiLayers: [7, 6, 5],
    summaryAr: 'تدمج وظائف طبقات Application و Presentation و Session في OSI ضمن طبقة واحدة.',
  },
  {
    id: 'transport',
    nameEn: 'Transport',
    nameAr: 'النقل',
    rfc1122Name: 'Transport Layer (RFC 1122)',
    mappedOsiLayers: [4],
    summaryAr: 'تقابل طبقة النقل في OSI وتعتمد أساساً على TCP و UDP.',
  },
  {
    id: 'internet',
    nameEn: 'Internet',
    nameAr: 'الإنترنت',
    rfc1122Name: 'Internet Layer (RFC 1122)',
    mappedOsiLayers: [3],
    summaryAr: 'تقابل طبقة الشبكة في OSI وتعتمد على IPv4 و IPv6 و ICMP.',
  },
  {
    id: 'link',
    nameEn: 'Link (Network Access)',
    nameAr: 'الوصل / الوصول للشبكة',
    rfc1122Name: 'Link Layer (RFC 1122)',
    mappedOsiLayers: [2, 1],
    summaryAr: 'تجمع وظائف طبقتي Data Link و Physical (وتُفصلان أحياناً في النموذج التعليمي ذي الـ 5 طبقات).',
  },
];
