import { useState } from 'react';
import { electOspfDrBdr, type OspfRouterInput } from '../utils/ospfDrElection';
import './OspfVisualizer.css';

interface OspfStateStep {
  name: string;
  packet: string;
  summaryAr: string;
}

const OSPF_STATES: readonly OspfStateStep[] = [
  {
    name: 'Down',
    packet: 'No Hello',
    summaryAr: 'الحالة الابتدائية: لم تُستلم أي حزمة Hello من الجار ضمن مدة Dead Interval.',
  },
  {
    name: 'Init',
    packet: 'Hello (1-Way)',
    summaryAr: 'استُلمت حزمة Hello من الجار، لكن معرّف الموجّه المحلي (Router ID) لم يظهر فيها بعد.',
  },
  {
    name: '2-Way',
    packet: 'Hello (Bidirectional)',
    summaryAr:
      'تم تأكيد الاتصال ثنائي الاتجاه (يرى الموجّه معرّفه داخل Hello الجار). هنا يُنتخب DR/BDR على شبكات Broadcast؛ وتبقى العلاقة بين DROTHER و DROTHER في حالة 2-Way بشكل طبيعي.',
  },
  {
    name: 'ExStart',
    packet: 'Empty DBD',
    summaryAr: 'بداية تكوين التجاور الكامل (Adjacency): يُختار Master/Slave (صاحب أعلى Router ID هو Master) ويُحدّد رقم التسلسل الابتدائي لرسائل DBD.',
  },
  {
    name: 'Exchange',
    packet: 'DBD Packets',
    summaryAr: 'يتبادل الجاران ملخصات قاعدة بيانات حالة الوصلة (LSDB) عبر حزم Database Description (DBD).',
  },
  {
    name: 'Loading',
    packet: 'LSR → LSU → LSAck',
    summaryAr: 'يطلب كل موجّه السجلات الناقصة أو الأحدث عبر LSR، فيرد الجار بالتفاصيل الكاملة عبر LSU ويتم تأكيدها بـ LSAck.',
  },
  {
    name: 'Full',
    packet: 'Synced LSDB ✓',
    summaryAr: 'اكتمل التزامن وأصبحت قاعدة بيانات LSDB متطابقة بين الجارين؛ الآن يشغّل كل موجّه خوارزمية SPF (Dijkstra) لحساب جدول التوجيه.',
  },
];

const PRIORITY_CHOICES = [0, 1, 10, 50, 100, 255] as const;

export function OspfVisualizer() {
  const [tab, setTab] = useState<'states' | 'dr'>('states');
  const [stateIdx, setStateIdx] = useState<number>(2);
  const [routers, setRouters] = useState<OspfRouterInput[]>([
    { name: 'R1', routerId: '1.1.1.1', priority: 1 },
    { name: 'R2', routerId: '2.2.2.2', priority: 1 },
    { name: 'R3', routerId: '3.3.3.3', priority: 1 },
    { name: 'R4', routerId: '4.4.4.4', priority: 1 },
  ]);

  const elected = electOspfDrBdr(routers);
  const activeState = OSPF_STATES[stateIdx] ?? OSPF_STATES[0];

  const updatePriority = (name: string, nextPriority: number) => {
    setRouters((prev) =>
      prev.map((r) => (r.name === name ? { ...r, priority: nextPriority } : r))
    );
  };

  return (
    <section className="ccna-ospf-viz" aria-label="محاكي حالات جوار OSPF وانتخاب DR و BDR">
      <div className="ccna-ospf-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'states'}
          className={`ccna-ospf-tab ${tab === 'states' ? 'is-active' : ''}`}
          onClick={() => setTab('states')}
        >
          حالات الجوار السبع (<bdi dir="ltr">OSPF Neighbor States</bdi>)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'dr'}
          className={`ccna-ospf-tab ${tab === 'dr' ? 'is-active' : ''}`}
          onClick={() => setTab('dr')}
        >
          انتخاب <bdi dir="ltr">DR / BDR</bdi>
        </button>
      </div>

      {tab === 'states' ? (
        <div className="ccna-ospf-states-panel">
          <div className="ccna-ospf-pipeline" dir="ltr">
            {OSPF_STATES.map((st, idx) => (
              <button
                key={st.name}
                type="button"
                className={`ccna-state-pill ${idx === stateIdx ? 'is-current' : idx < stateIdx ? 'is-past' : ''}`}
                onClick={() => setStateIdx(idx)}
              >
                <span>{idx + 1}. {st.name}</span>
              </button>
            ))}
          </div>
          <div className="ccna-ospf-detail">
            <div className="ccna-ospf-detail-head">
              <strong><bdi dir="ltr">{activeState.name}</bdi></strong>
              <span className="ccna-ospf-pkt"><bdi dir="ltr">{activeState.packet}</bdi></span>
            </div>
            <p>{activeState.summaryAr}</p>
          </div>
        </div>
      ) : (
        <div className="ccna-ospf-dr-panel">
          <div className="ccna-ospf-router-grid">
            {elected.map((r) => (
              <div key={r.name} className={`ccna-ospf-card role-${r.role.toLowerCase()}`}>
                <div className="ccna-ospf-card-head">
                  <strong dir="ltr">{r.name}</strong>
                  <span className="ccna-role-badge" dir="ltr">{r.role}</span>
                </div>
                <div className="ccna-ospf-rid" dir="ltr">RID: {r.routerId}</div>
                <label className="ccna-ospf-pri-select">
                  <span>الأولوية (<bdi dir="ltr">Priority</bdi>)</span>
                  <select
                    value={r.priority}
                    onChange={(e) => updatePriority(r.name, Number(e.target.value))}
                  >
                    {PRIORITY_CHOICES.map((p) => (
                      <option key={p} value={p}>
                        {p === 0 ? '0 (لا يترشح)' : p}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ))}
          </div>
          <p className="ccna-ospf-note">
            تُجرى انتخابات <bdi dir="ltr">DR/BDR</bdi> على الشبكات متعددة الوصول (<bdi dir="ltr">Broadcast / NBMA</bdi>) فقط، وليس على وصلات <bdi dir="ltr">Point-to-Point</bdi>. يفوز صاحب أعلى <bdi dir="ltr">Priority</bdi> (وعند التساوي أعلى <bdi dir="ltr">Router ID</bdi>)، والقيمة `0` تمنع الموجّه من الترشح نهائياً.
          </p>
        </div>
      )}
    </section>
  );
}
