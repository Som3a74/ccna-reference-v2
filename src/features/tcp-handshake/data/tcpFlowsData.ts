export type TcpFlowMode = 'handshake' | 'teardown';

export interface TcpExchangeStep {
  id: number;
  direction: 'client-to-server' | 'server-to-client' | 'none';
  flags: string;
  seqAckLabel: string;
  clientState: string;
  serverState: string;
  colorVar: string;
  captionAr: string;
  rfcSection: string;
}

export const TCP_HANDSHAKE_STEPS: readonly TcpExchangeStep[] = [
  {
    id: 1,
    direction: 'none',
    flags: 'READY',
    seqAckLabel: 'Waiting for connection',
    clientState: 'CLOSED',
    serverState: 'LISTEN',
    colorVar: 'var(--ccna-text-muted)',
    captionAr:
      'الحالة الابتدائية: الخادم (Server) في حالة LISTEN ينتظر الاتصالات على المنفذ (مثل 443)، بينما العميل (Client) يستعد لبدء الاتصال.',
    rfcSection: 'RFC 9293 Section 3.3.2',
  },
  {
    id: 2,
    direction: 'client-to-server',
    flags: 'SYN',
    seqAckLabel: 'Seq = 100',
    clientState: 'SYN-SENT',
    serverState: 'LISTEN',
    colorVar: 'var(--ccna-pdu-segment)',
    captionAr:
      'الرسالة 1 (SYN): يُرسل العميل قطعة TCP مفعَّل بها علم SYN مع رقم تسلسل ابتدائي عشوائي (ISN = 100)، وينتقل إلى حالة SYN-SENT.',
    rfcSection: 'RFC 9293 Section 3.5',
  },
  {
    id: 3,
    direction: 'server-to-client',
    flags: 'SYN, ACK',
    seqAckLabel: 'Seq = 300, Ack = 101',
    clientState: 'SYN-SENT',
    serverState: 'SYN-RECEIVED',
    colorVar: 'var(--ccna-pdu-packet)',
    captionAr:
      'الرسالة 2 (SYN-ACK): يردّ الخادم برقم تسلسله الابتدائي (Seq = 300) ويؤكد استلام SYN العميل بإرسال Ack = 101 (لأن علم SYN يستهلك رقم تسلسل واحدًا: 100 + 1).',
    rfcSection: 'RFC 9293 Section 3.5',
  },
  {
    id: 4,
    direction: 'client-to-server',
    flags: 'ACK',
    seqAckLabel: 'Seq = 101, Ack = 301',
    clientState: 'ESTABLISHED',
    serverState: 'ESTABLISHED',
    colorVar: 'var(--ccna-success)',
    captionAr:
      'الرسالة 3 (ACK): يؤكد العميل استلام SYN الخادم بإرسال Ack = 301 (300 + 1). الآن ينتقل الطرفان إلى حالة ESTABLISHED ويمكن بدء تبادل البيانات بالاتجاهين.',
    rfcSection: 'RFC 9293 Section 3.5',
  },
];

export const TCP_TEARDOWN_STEPS: readonly TcpExchangeStep[] = [
  {
    id: 1,
    direction: 'none',
    flags: 'ACTIVE',
    seqAckLabel: 'Full-Duplex Data Transfer',
    clientState: 'ESTABLISHED',
    serverState: 'ESTABLISHED',
    colorVar: 'var(--ccna-success)',
    captionAr:
      'الاتصال نشط (ESTABLISHED) بالاتجاهين (Full-Duplex). لأن كل اتجاه يُغلق بشكل مستقل في TCP، يتطلب الإنهاء الطبيعي (Graceful Teardown) 4 رسائل.',
    rfcSection: 'RFC 9293 Section 3.6',
  },
  {
    id: 2,
    direction: 'client-to-server',
    flags: 'FIN, ACK',
    seqAckLabel: 'Seq = 500, Ack = 800',
    clientState: 'FIN-WAIT-1',
    serverState: 'ESTABLISHED',
    colorVar: 'var(--ccna-warning)',
    captionAr:
      'الرسالة 1 (FIN): أنهى العميل إرسال بياناته، فيرسل FIN ليخبر الخادم "لا مزيد من البيانات لديّ لإرسالها"، وينتقل إلى حالة FIN-WAIT-1.',
    rfcSection: 'RFC 9293 Section 3.6',
  },
  {
    id: 3,
    direction: 'server-to-client',
    flags: 'ACK',
    seqAckLabel: 'Seq = 800, Ack = 501',
    clientState: 'FIN-WAIT-2',
    serverState: 'CLOSE-WAIT',
    colorVar: 'var(--ccna-pdu-segment)',
    captionAr:
      'الرسالة 2 (ACK): يؤكد الخادم استلام FIN بإرسال Ack = 501 (لأن FIN يستهلك رقم تسلسل واحدًا). يصبح الاتصال نصف مغلق (Half-Closed): لا يزال بإمكان الخادم إرسال بياناته المتبقية.',
    rfcSection: 'RFC 9293 Section 3.6',
  },
  {
    id: 4,
    direction: 'server-to-client',
    flags: 'FIN, ACK',
    seqAckLabel: 'Seq = 800, Ack = 501',
    clientState: 'FIN-WAIT-2',
    serverState: 'LAST-ACK',
    colorVar: 'var(--ccna-warning)',
    captionAr:
      'الرسالة 3 (FIN): بعد أن ينهي الخادم إرسال بياناته، يُرسل بدوره FIN لإغلاق اتجاه الإرسال الخاص به وينتقل إلى حالة LAST-ACK.',
    rfcSection: 'RFC 9293 Section 3.6',
  },
  {
    id: 5,
    direction: 'client-to-server',
    flags: 'ACK',
    seqAckLabel: 'Seq = 501, Ack = 801',
    clientState: 'TIME-WAIT → CLOSED',
    serverState: 'CLOSED',
    colorVar: 'var(--ccna-pdu-data)',
    captionAr:
      'الرسالة 4 (ACK): يؤكد العميل استلام FIN الخادم بإرسال Ack = 801، فينتقل الخادم إلى CLOSED، بينما ينتظر العميل فترة قصيرة في TIME-WAIT للتأكد من وصول الـ ACK ثم يُغلق الاتصال.',
    rfcSection: 'RFC 9293 Section 3.6',
  },
];
