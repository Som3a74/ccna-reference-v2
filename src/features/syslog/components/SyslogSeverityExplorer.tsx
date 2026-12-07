import { useId, useState } from 'react';
import './SyslogSeverityExplorer.css';

interface SyslogLevel {
  level: number;
  name: string;
  meaningAr: string;
  sampleLog: string;
}

const SYSLOG_LEVELS: readonly SyslogLevel[] = [
  { level: 0, name: 'Emergency', meaningAr: 'النظام غير قابل للاستخدام تماماً', sampleLog: '%SYS-0-CRASH: System unusable' },
  { level: 1, name: 'Alert', meaningAr: 'يتطلب تدخلاً فورياً', sampleLog: '%ENV-1-TEMP: Over-temperature alert' },
  { level: 2, name: 'Critical', meaningAr: 'حالة حرجة في النظام', sampleLog: '%SYS-2-MALLOCFAIL: Memory allocation failed' },
  { level: 3, name: 'Error', meaningAr: 'خطأ في التشغيل', sampleLog: '%LINK-3-UPDOWN: Interface Gi0/1 changed state to down' },
  { level: 4, name: 'Warning', meaningAr: 'تحذير محتمل', sampleLog: '%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch' },
  { level: 5, name: 'Notification', meaningAr: 'حدث طبيعي لكنه مهم', sampleLog: '%LINEPROTO-5-UPDOWN: Line protocol on Gi0/1 up' },
  { level: 6, name: 'Informational', meaningAr: 'رسائل معلوماتية روتينية', sampleLog: '%SEC-6-IPACCESSLOGP: Permitted tcp packet' },
  { level: 7, name: 'Debugging', meaningAr: 'رسائل تصحيح الأخطاء التفصيلية', sampleLog: '%OSPF-7-HELLO: Received hello from 2.2.2.2' },
];

export function SyslogSeverityExplorer() {
  const [trapLevel, setTrapLevel] = useState<number>(4);
  const selectId = useId();

  return (
    <section className="ccna-syslog-viz" aria-label="مستكشف مستويات خطورة Syslog">
      <div className="ccna-syslog-head">
        <label htmlFor={selectId}>
          حد التسجيل المُعدّ (<code dir="ltr">logging trap {trapLevel}</code>):
        </label>
        <select
          id={selectId}
          value={trapLevel}
          onChange={(e) => setTrapLevel(Number(e.target.value))}
        >
          {SYSLOG_LEVELS.map((l) => (
            <option key={l.level} value={l.level}>
              {l.level} — {l.name}
            </option>
          ))}
        </select>
      </div>

      <div className="ccna-syslog-list">
        {SYSLOG_LEVELS.map((item) => {
          const isLogged = item.level <= trapLevel;
          return (
            <div
              key={item.level}
              className={`ccna-syslog-row ${isLogged ? 'is-logged' : 'is-filtered'}`}
            >
              <span className="ccna-syslog-num" dir="ltr">
                {item.level} {item.name}
              </span>
              <span className="ccna-syslog-desc">{item.meaningAr}</span>
              <code className="ccna-syslog-sample" dir="ltr">
                {item.sampleLog}
              </code>
              <span className="ccna-syslog-flag">
                {isLogged ? 'يُسجَّل ✓' : 'مُستبعد'}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
