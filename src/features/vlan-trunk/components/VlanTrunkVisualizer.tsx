import { useState } from 'react';
import './VlanTrunkVisualizer.css';

interface VlanScenario {
  vid: number;
  nameAr: string;
  nameEn: string;
  isNative: boolean;
  colorVar: string;
  explanationAr: string;
}

const SCENARIOS: readonly VlanScenario[] = [
  {
    vid: 10,
    nameAr: 'شبكة المبيعات',
    nameEn: 'VLAN 10 (Sales)',
    isNative: false,
    colorVar: 'var(--ccna-pdu-segment)',
    explanationAr:
      'يصل الإطار غير موسوم (Untagged) من منفذ Access على SW1، فيُدرج SW1 وسم 802.1Q (4 بايت: TPID=0x8100, VID=10) قبل إرساله عبر وصلة Trunk، ثم يُزيله SW2 قبل تسليمه للجهاز على منفذ Access في VLAN 10.',
  },
  {
    vid: 20,
    nameAr: 'شبكة الهندسة',
    nameEn: 'VLAN 20 (Engineering)',
    isNative: false,
    colorVar: 'var(--ccna-pdu-packet)',
    explanationAr:
      'يُدرج SW1 وسم 802.1Q بقيمة VID=20 لتمييز حركة VLAN 20 عن VLAN 10 على نفس كابل الـ Trunk، ويُزيله SW2 عند الخروج لمنفذ Access.',
  },
  {
    vid: 99,
    nameAr: 'الشبكة الأصلية (Native)',
    nameEn: 'VLAN 99 (Native VLAN)',
    isNative: true,
    colorVar: 'var(--ccna-warning)',
    explanationAr:
      'لأن VLAN 99 هي الـ Native VLAN على وصلة الـ Trunk، يعبر الإطار وصلة الـ Trunk بدون وسم 802.1Q (Untagged). يجب أن تتطابق الـ Native VLAN على طرفي الـ Trunk لتجنب أخطاء التوجيه الأمني (VLAN Hopping) وتنبيهات CDP/STP.',
  },
];

export function VlanTrunkVisualizer() {
  const [selectedVid, setSelectedVid] = useState<number>(10);
  const scenario = SCENARIOS.find((s) => s.vid === selectedVid) ?? SCENARIOS[0];

  return (
    <section className="ccna-vlan-viz" aria-label="محاكي VLAN ووسم 802.1Q على وصلة Trunk">
      <div className="ccna-vlan-tabs" role="tablist" aria-label="اختر VLAN للإرسال">
        {SCENARIOS.map((item) => (
          <button
            key={item.vid}
            type="button"
            role="tab"
            aria-selected={item.vid === selectedVid}
            className={`ccna-vlan-tab ${item.vid === selectedVid ? 'is-active' : ''}`}
            onClick={() => setSelectedVid(item.vid)}
          >
            <bdi dir="ltr">{item.nameEn}</bdi> — {item.nameAr}
          </button>
        ))}
      </div>

      {/* SVG Switch-Trunk-Switch diagram */}
      <div className="ccna-vlan-stage" dir="ltr">
        <svg viewBox="0 0 680 170" className="ccna-vlan-svg" role="img" aria-label={`802.1Q Trunk frame for VLAN ${scenario.vid}`}>
          {/* Links */}
          <line x1={105} y1={84} x2={195} y2={84} stroke={scenario.colorVar} strokeWidth={3} />
          <line x1={295} y1={84} x2={385} y2={84} stroke={scenario.colorVar} strokeWidth={5} />
          <line x1={485} y1={84} x2={575} y2={84} stroke={scenario.colorVar} strokeWidth={3} />

          {/* Host 1 */}
          <rect x={20} y={58} width={85} height={52} rx={8} fill="var(--ccna-surface-elevated)" stroke={scenario.colorVar} strokeWidth={2} />
          <text x={62} y={81} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="11.5" fontWeight="700">PC A</text>
          <text x={62} y={98} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="10">VLAN {scenario.vid}</text>

          {/* SW1 */}
          <rect x={195} y={54} width={100} height={60} rx={8} fill="var(--ccna-surface-elevated)" stroke="var(--ccna-accent)" strokeWidth={2} />
          <text x={245} y={80} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="12.5" fontWeight="700">SW1</text>
          <text x={245} y={98} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="9.5">
            {scenario.isNative ? 'Keep Untagged' : `Insert VID=${scenario.vid}`}
          </text>

          {/* SW2 */}
          <rect x={385} y={54} width={100} height={60} rx={8} fill="var(--ccna-surface-elevated)" stroke="var(--ccna-accent)" strokeWidth={2} />
          <text x={435} y={80} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="12.5" fontWeight="700">SW2</text>
          <text x={435} y={98} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="9.5">
            {scenario.isNative ? 'Native VLAN 99' : `Strip VID=${scenario.vid}`}
          </text>

          {/* Host 2 */}
          <rect x={575} y={58} width={85} height={52} rx={8} fill="var(--ccna-surface-elevated)" stroke={scenario.colorVar} strokeWidth={2} />
          <text x={617} y={81} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="11.5" fontWeight="700">PC B</text>
          <text x={617} y={98} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="10">VLAN {scenario.vid}</text>

          {/* Access / Trunk labels */}
          <text x={150} y={70} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="10">Access (Untagged)</text>
          <text x={340} y={34} textAnchor="middle" fill={scenario.colorVar} fontSize="11" fontWeight="700">
            802.1Q Trunk (Native: 99)
          </text>
          <rect x={286} y={42} width={108} height={24} rx={12} fill="var(--ccna-surface)" stroke={scenario.colorVar} strokeWidth={1.8} />
          <text x={340} y={58} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="10.5" fontWeight="700">
            {scenario.isNative ? 'Untagged Frame' : `Tag: VID ${scenario.vid}`}
          </text>
          <text x={530} y={70} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="10">Access (Untagged)</text>
        </svg>
      </div>

      {/* Frame anatomy on the Trunk */}
      <div className="ccna-vlan-frame" dir="ltr">
        <span className="ccna-f-seg">Dst MAC (6B)</span>
        <span className="ccna-f-seg">Src MAC (6B)</span>
        {!scenario.isNative && (
          <span
            className="ccna-f-seg ccna-f-tag"
            style={{ borderColor: scenario.colorVar }}
          >
            802.1Q Tag (4B): TPID 0x8100 | PCP | DEI | VID={scenario.vid}
          </span>
        )}
        <span className="ccna-f-seg">Type (2B)</span>
        <span className="ccna-f-seg">Payload</span>
        <span className="ccna-f-seg">FCS (4B)</span>
      </div>

      <p
        className="ccna-vlan-caption"
        style={{ borderInlineStartColor: scenario.colorVar }}
      >
        {scenario.explanationAr}
      </p>
    </section>
  );
}
