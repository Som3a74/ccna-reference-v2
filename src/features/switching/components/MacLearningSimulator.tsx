import { useState } from 'react';
import './MacLearningSimulator.css';

interface HostNode {
  id: 'PC1' | 'PC2' | 'PC3' | 'PC4';
  mac: string;
  port: string;
}

const HOSTS: readonly HostNode[] = [
  { id: 'PC1', mac: 'AA:AA:AA:00:00:01', port: 'Fa0/1' },
  { id: 'PC2', mac: 'BB:BB:BB:00:00:02', port: 'Fa0/2' },
  { id: 'PC3', mac: 'CC:CC:CC:00:00:03', port: 'Fa0/3' },
  { id: 'PC4', mac: 'DD:DD:DD:00:00:04', port: 'Fa0/4' },
];

export function MacLearningSimulator() {
  const [macTable, setMacTable] = useState<Record<string, string>>({});
  const [srcId, setSrcId] = useState<HostNode['id']>('PC1');
  const [dstId, setDstId] = useState<HostNode['id']>('PC3');
  const [lastActionAr, setLastActionAr] = useState<string>(
    'جدول عناوين MAC فارغ حالياً. اضغط "إرسال إطار" لمشاهدة كيف يتعلم المبدّل (Switch) العناوين تلقائياً.'
  );
  const [lastDecision, setLastDecision] = useState<'idle' | 'flood' | 'forward'>('idle');

  const sendFrame = () => {
    const src = HOSTS.find((h) => h.id === srcId)!;
    const dst = HOSTS.find((h) => h.id === dstId)!;

    if (src.id === dst.id) {
      setLastActionAr('اختر جهازين مختلفين للمصدر والوجهة.');
      return;
    }

    const updated = { ...macTable, [src.mac]: src.port };
    const knownDstPort = updated[dst.mac];

    setMacTable(updated);

    if (!knownDstPort) {
      setLastDecision('flood');
      setLastActionAr(
        `1) تعلّم المبدّل عنوان المصدر ${src.mac} على المنفذ ${src.port}. 2) لم يجد عنوان الوجهة ${dst.mac} في الجدول، فقام بغمر الإطار (Unknown Unicast Flooding) إلى جميع المنافذ ما عدا ${src.port}.`
      );
    } else {
      setLastDecision('forward');
      setLastActionAr(
        `1) تأكد المبدّل من عنوان المصدر ${src.mac} على ${src.port}. 2) وجد عنوان الوجهة ${dst.mac} مسجلاً على ${knownDstPort}، فمرّر الإطار مباشرةً (Known Unicast Forward) إلى ${knownDstPort} فقط!`
      );
    }
  };

  return (
    <section className="ccna-mac-sim" aria-label="محاكي تعلّم جدول MAC والغمر والتمرير">
      <div className="ccna-mac-controls">
        <label className="ccna-mac-field">
          <span>المرسِل (<bdi dir="ltr">Source</bdi>)</span>
          <select value={srcId} onChange={(e) => setSrcId(e.target.value as HostNode['id'])}>
            {HOSTS.map((h) => (
              <option key={h.id} value={h.id}>{h.id} ({h.port})</option>
            ))}
          </select>
        </label>
        <label className="ccna-mac-field">
          <span>المستقبِل (<bdi dir="ltr">Destination</bdi>)</span>
          <select value={dstId} onChange={(e) => setDstId(e.target.value as HostNode['id'])}>
            {HOSTS.map((h) => (
              <option key={h.id} value={h.id}>{h.id} ({h.port})</option>
            ))}
          </select>
        </label>
        <div className="ccna-mac-actions">
          <button type="button" className="ccna-btn ccna-btn-primary" onClick={sendFrame}>
            إرسال إطار (<bdi dir="ltr">Send Frame</bdi>)
          </button>
          <button
            type="button"
            className="ccna-btn"
            onClick={() => {
              setMacTable({});
              setLastDecision('idle');
              setLastActionAr('تم مسح جدول MAC (clear mac address-table dynamic).');
            }}
          >
            مسح الجدول
          </button>
        </div>
      </div>

      <p className={`ccna-mac-log decision-${lastDecision}`} aria-live="polite">
        {lastActionAr}
      </p>

      <div className="ccna-mac-table-wrap" dir="ltr">
        <table className="ccna-mac-table">
          <thead>
            <tr>
              <th>VLAN</th>
              <th>MAC Address</th>
              <th>Type</th>
              <th>Port</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(macTable).length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', opacity: 0.65 }}>
                  (MAC Address Table is empty)
                </td>
              </tr>
            ) : (
              Object.entries(macTable).map(([mac, port]) => (
                <tr key={mac}>
                  <td>10</td>
                  <td><strong>{mac}</strong></td>
                  <td>DYNAMIC</td>
                  <td>{port}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
