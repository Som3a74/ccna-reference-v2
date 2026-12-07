import { useState } from 'react';
import './L2SecuritySim.css';

type AttackId = 'port-sec' | 'dhcp-snoop' | 'dai';

interface L2DefenseScenario {
  id: AttackId;
  tabAr: string;
  defenseEn: string;
  attackDescAr: string;
  defenseActionAr: string;
  keyRuleAr: string;
}

const SCENARIOS: readonly L2DefenseScenario[] = [
  {
    id: 'port-sec',
    tabAr: 'انتحال / إغراق MAC',
    defenseEn: 'Port Security',
    attackDescAr: 'يُوصل مهاجم جهازاً غير مصرح به (أو يرسل مئات عناوين Source MAC المزيفة) على منفذ Access محصور بـ maximum 1.',
    defenseActionAr:
      'يُطبّق المبدّل وضع المخالفة (Violation Mode): الافتراضي Shutdown (يُغلق المنفذ بحالة err-disabled ويُسجل Syslog/SNMP)، أو Restrict (يسقط الإطارات ويزيد العدّاد ويُسجل)، أو Protect (يسقط بصمت دون تسجيل).',
    keyRuleAr: 'يتطلب أن يكون المنفذ Access أو Trunk ثابتاً (ليس Dynamic).',
  },
  {
    id: 'dhcp-snoop',
    tabAr: 'خادم DHCP مزيف',
    defenseEn: 'DHCP Snooping',
    attackDescAr: 'يُرسل جهاز مهاجم على منفذ Untrusted رسائل DHCPOFFER مزيفة لتوجيه الضحايا نحو بوابة افتراضية خبيثة (Man-in-the-Middle).',
    defenseActionAr:
      'يسقط المبدّل أي رسالة خادم DHCP (DHCPOFFER / DHCPACK) قادمة من منفذ Untrusted، ولا يسمح بها إلا على المنافذ المضبوطة كـ Trusted (المتصلة بخادم DHCP الشرعي)، ويبني جدول DHCP Snooping Binding Table.',
    keyRuleAr: 'افتراضياً جميع المنافذ Untrusted حتى تضبط منفذ الخادم بـ ip dhcp snooping trust.',
  },
  {
    id: 'dai',
    tabAr: 'تسميم ARP',
    defenseEn: 'Dynamic ARP Inspection (DAI)',
    attackDescAr: 'يرسل المهاجم رسائل ARP Reply مزيفة (ARP Spoofing) لربط عنوان IP البوابة الافتراضية بعنوان MAC الخاص به.',
    defenseActionAr:
      'يفحص DAI كل حزمة ARP واردة على المنافذ Untrusted ويقارن زوج (IP ↔ MAC ↔ Port ↔ VLAN) مع جدول DHCP Snooping Binding Table؛ فإذا لم يتطابق يسقط الحزمة فوراً!',
    keyRuleAr: 'يعتمد DAI أساساً على قاعدة بيانات DHCP Snooping (أو ARP ACL للأجهزة ذات IP الثابت).',
  },
];

export function L2SecuritySim() {
  const [selected, setSelected] = useState<AttackId>('port-sec');
  const active = SCENARIOS.find((s) => s.id === selected) ?? SCENARIOS[0];

  return (
    <section className="ccna-l2sec-viz" aria-label="محاكي حماية الطبقة الثانية">
      <div className="ccna-l2sec-tabs" role="tablist">
        {SCENARIOS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === selected}
            className={`ccna-l2sec-tab ${item.id === selected ? 'is-active' : ''}`}
            onClick={() => setSelected(item.id)}
          >
            <bdi dir="ltr">{item.defenseEn}</bdi> — {item.tabAr}
          </button>
        ))}
      </div>

      <div className="ccna-l2sec-grid">
        <div className="ccna-l2sec-card is-attack">
          <strong>الهجوم (<bdi dir="ltr">Attack</bdi>)</strong>
          <p>{active.attackDescAr}</p>
        </div>
        <div className="ccna-l2sec-card is-defense">
          <strong>استجابة المبدّل (<bdi dir="ltr">{active.defenseEn}</bdi>)</strong>
          <p>{active.defenseActionAr}</p>
        </div>
      </div>

      <p className="ccna-l2sec-rule">
        <strong>قاعدة الاختبار:</strong> {active.keyRuleAr}
      </p>
    </section>
  );
}
