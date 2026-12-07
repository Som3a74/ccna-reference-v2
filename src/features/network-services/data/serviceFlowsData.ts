export type ServiceProtocolId = 'arp' | 'dhcp' | 'dns';

export interface ServiceActor {
  id: string;
  title: string;
  subtitle: string;
}

export interface ServiceStep {
  id: number;
  fromIndex: number;
  toIndex: number;
  messageType: string;
  deliveryMode: 'Broadcast' | 'Unicast' | 'Cache';
  detailLine: string;
  colorVar: string;
  captionAr: string;
}

export interface ServiceFlowDefinition {
  id: ServiceProtocolId;
  tabLabelAr: string;
  tabLabelEn: string;
  rfcId: string;
  rfcSection: string;
  rfcUrl: string;
  actors: readonly ServiceActor[];
  steps: readonly ServiceStep[];
}

export const SERVICE_FLOWS: Record<ServiceProtocolId, ServiceFlowDefinition> = {
  arp: {
    id: 'arp',
    tabLabelAr: 'حل العناوين',
    tabLabelEn: 'ARP',
    rfcId: 'RFC 826',
    rfcSection: 'STD 37 — Ethernet ARP',
    rfcUrl: 'https://www.rfc-editor.org/rfc/rfc826',
    actors: [
      { id: 'hostA', title: 'Host A', subtitle: '192.168.1.10' },
      { id: 'switch', title: 'Switch', subtitle: 'Layer 2 VLAN' },
      { id: 'target', title: 'Router / Target', subtitle: '192.168.1.1' },
    ],
    steps: [
      {
        id: 1,
        fromIndex: 0,
        toIndex: 1,
        messageType: 'ARP Request',
        deliveryMode: 'Broadcast',
        detailLine: 'Dst MAC: FF:FF:FF:FF:FF:FF | Who has 192.168.1.1?',
        colorVar: 'var(--ccna-warning)',
        captionAr:
          '1) يبحث Host A في جدول ARP Cache فلا يجد عنوان MAC الخاص بـ 192.168.1.1، فيُرسل رسالة ARP Request بثاً شاملاً (Broadcast) إلى FF:FF:FF:FF:FF:FF.',
      },
      {
        id: 2,
        fromIndex: 1,
        toIndex: 2,
        messageType: 'Flood ARP Request',
        deliveryMode: 'Broadcast',
        detailLine: 'Switch floods to all ports in same VLAN',
        colorVar: 'var(--ccna-warning)',
        captionAr:
          '2) يغمر المبدّل (Switch) إطار الـ Broadcast عبر جميع المنافذ في نفس الـ VLAN (ما عدا منفذ الدخول)، فتتجاهله الأجهزة غير المعنية بينما يتعرف 192.168.1.1 على عنوانه.',
      },
      {
        id: 3,
        fromIndex: 2,
        toIndex: 0,
        messageType: 'ARP Reply',
        deliveryMode: 'Unicast',
        detailLine: '192.168.1.1 is at AA:BB:CC:11:22:33',
        colorVar: 'var(--ccna-success)',
        captionAr:
          '3) يردّ الجهاز 192.168.1.1 برسالة ARP Reply مباشرة (Unicast) إلى Host A تتضمن عنوان MAC الخاص به (AA:BB:CC:11:22:33).',
      },
      {
        id: 4,
        fromIndex: 0,
        toIndex: 0,
        messageType: 'Update ARP Cache',
        deliveryMode: 'Cache',
        detailLine: '192.168.1.1 → AA:BB:CC:11:22:33 (Dynamic)',
        colorVar: 'var(--ccna-accent)',
        captionAr:
          '4) يحفظ Host A النتيجة مؤقتاً في جدول ARP Cache، ويصبح جاهزاً لبناء إطار Ethernet وإرسال الحزمة فوراً دون تكرار الطلب.',
      },
    ],
  },
  dhcp: {
    id: 'dhcp',
    tabLabelAr: 'توزيع العناوين',
    tabLabelEn: 'DHCP DORA',
    rfcId: 'RFC 2131',
    rfcSection: 'Section 3.1 (DORA)',
    rfcUrl: 'https://www.rfc-editor.org/rfc/rfc2131',
    actors: [
      { id: 'client', title: 'DHCP Client', subtitle: '0.0.0.0 (UDP 68)' },
      { id: 'server', title: 'DHCP Server', subtitle: '192.168.1.1 (UDP 67)' },
    ],
    steps: [
      {
        id: 1,
        fromIndex: 0,
        toIndex: 1,
        messageType: 'D — DHCPDISCOVER',
        deliveryMode: 'Broadcast',
        detailLine: 'Src 0.0.0.0:68 → Dst 255.255.255.255:67',
        colorVar: 'var(--ccna-warning)',
        captionAr:
          '1) Discover: لا يملك العميل عنوان IP بعد، فيُرسل DHCPDISCOVER بثاً شاملاً على منفذ UDP 67 للبحث عن خوادم DHCP متاحة في الشبكة.',
      },
      {
        id: 2,
        fromIndex: 1,
        toIndex: 0,
        messageType: 'O — DHCPOFFER',
        deliveryMode: 'Unicast',
        detailLine: 'Offer yiaddr: 192.168.1.50/24 | GW: 192.168.1.1 | DNS: 8.8.8.8',
        colorVar: 'var(--ccna-pdu-segment)',
        captionAr:
          '2) Offer: يردّ خادم DHCP بعرض (DHCPOFFER) يتضمن عنوان IP متاحاً (192.168.1.50/24) مع قناع الشبكة والبوابة الافتراضية ومدة الإيجار (Lease Time).',
      },
      {
        id: 3,
        fromIndex: 0,
        toIndex: 1,
        messageType: 'R — DHCPREQUEST',
        deliveryMode: 'Broadcast',
        detailLine: 'Accept 192.168.1.50 from Server 192.168.1.1',
        colorVar: 'var(--ccna-pdu-packet)',
        captionAr:
          '3) Request: يقبل العميل العرض بإرسال DHCPREQUEST بثاً شاملاً مع تحديد معرّف الخادم المختار (Server Identifier)، حتى تسحب أي خوادم DHCP أخرى عروضها.',
      },
      {
        id: 4,
        fromIndex: 1,
        toIndex: 0,
        messageType: 'A — DHCPACK',
        deliveryMode: 'Unicast',
        detailLine: 'Lease Confirmed: 192.168.1.50/24 (24h)',
        colorVar: 'var(--ccna-success)',
        captionAr:
          '4) Acknowledge: يُثبّت الخادم الإيجار في قاعدة بياناته ويُرسل DHCPACK (أو DHCPNAK إذا لم يعد العنوان متاحاً)، فيُطبّق العميل إعدادات IP على واجهته.',
      },
    ],
  },
  dns: {
    id: 'dns',
    tabLabelAr: 'ترجمة الأسماء',
    tabLabelEn: 'DNS',
    rfcId: 'RFC 1034 / 1035',
    rfcSection: 'STD 13 — Domain Name System',
    rfcUrl: 'https://www.rfc-editor.org/rfc/rfc1034',
    actors: [
      { id: 'client', title: 'Client', subtitle: 'Stub Resolver' },
      { id: 'resolver', title: 'Recursive Resolver', subtitle: 'UDP/TCP 53' },
      { id: 'hierarchy', title: 'Root → TLD → Auth NS', subtitle: '(.) → (.com) → example.com' },
    ],
    steps: [
      {
        id: 1,
        fromIndex: 0,
        toIndex: 1,
        messageType: 'Recursive Query',
        deliveryMode: 'Unicast',
        detailLine: 'UDP/53: What is A record for www.example.com?',
        colorVar: 'var(--ccna-pdu-segment)',
        captionAr:
          '1) يُرسل العميل استعلام DNS تكرارياً (Recursive Query) عبر منفذ UDP 53 إلى خادم DNS المُعدّ لديه (Recursive Resolver) طلباً لسجل A الخاص بـ www.example.com.',
      },
      {
        id: 2,
        fromIndex: 1,
        toIndex: 2,
        messageType: 'Iterative Queries',
        deliveryMode: 'Unicast',
        detailLine: 'Resolver → Root (.) → TLD (.com) → Authoritative NS',
        colorVar: 'var(--ccna-pdu-packet)',
        captionAr:
          '2) إذا لم تكن النتيجة في ذاكرة التخزين المؤقت (Cache)، يُجري الـ Resolver سلسلة استعلامات تتابعية (Iterative): يسأل خادم الجذر (.) ثم خادم (.com) وصولاً إلى الخادم الموثوق (Authoritative NS).',
      },
      {
        id: 3,
        fromIndex: 2,
        toIndex: 1,
        messageType: 'Authoritative Answer',
        deliveryMode: 'Unicast',
        detailLine: 'www.example.com → A 93.184.216.34 (TTL 3600s)',
        colorVar: 'var(--ccna-pdu-frame)',
        captionAr:
          '3) يُعيد الخادم الموثوق لنطاق example.com سجل A الذي يحتوي على عنوان IPv4 (93.184.216.34) مع مدة الصلاحية (TTL).',
      },
      {
        id: 4,
        fromIndex: 1,
        toIndex: 0,
        messageType: 'DNS Response & Cache',
        deliveryMode: 'Unicast',
        detailLine: 'Cached for TTL | Returned 93.184.216.34 to Client',
        colorVar: 'var(--ccna-success)',
        captionAr:
          '4) يُخزّن الـ Resolver الإجابة مؤقتاً طوال مدة TTL لتسريع الاستعلامات اللاحقة، ويُسلّم عنوان IP إلى العميل ليبدأ الاتصال الفعلي بالتطبيق.',
      },
    ],
  },
};
