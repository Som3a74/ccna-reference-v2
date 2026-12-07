import { useState } from 'react';
import {
  computeStpElection,
  type PortRole,
  type StpSwitchConfig,
} from '../utils/stpElection';
import './StpElectionVisualizer.css';

const PRIORITY_OPTIONS = [4096, 8192, 24576, 28672, 32768, 36864] as const;
const COST_OPTIONS = [
  { label: '10 Gbps (Cost 2)', cost: 2 },
  { label: '1 Gbps (Cost 4)', cost: 4 },
  { label: '100 Mbps (Cost 19)', cost: 19 },
] as const;

function roleColor(role: PortRole): string {
  if (role === 'DP') return 'var(--ccna-success)';
  if (role === 'RP') return 'var(--ccna-accent)';
  return 'var(--ccna-danger)';
}

export function StpElectionVisualizer() {
  const [sw1Pri, setSw1Pri] = useState<number>(32768);
  const [sw2Pri, setSw2Pri] = useState<number>(32768);
  const [sw3Pri, setSw3Pri] = useState<number>(32768);

  const [cost12, setCost12] = useState<number>(4);
  const [cost13, setCost13] = useState<number>(4);
  const [cost23, setCost23] = useState<number>(4);

  const switches: [StpSwitchConfig, StpSwitchConfig, StpSwitchConfig] = [
    { id: 'SW1', priority: sw1Pri, mac: '00:00:00:00:00:01' },
    { id: 'SW2', priority: sw2Pri, mac: '00:00:00:00:00:02' },
    { id: 'SW3', priority: sw3Pri, mac: '00:00:00:00:00:03' },
  ];

  const result = computeStpElection(switches, {
    sw1Sw2: cost12,
    sw1Sw3: cost13,
    sw2Sw3: cost23,
  });

  return (
    <section className="ccna-stp-viz" aria-label="محاكي انتخاب الجسر الجذري STP و RSTP">
      <div className="ccna-stp-controls">
        <label className="ccna-stp-field">
          <span>أولوية <bdi dir="ltr">SW1 (MAC ..:01)</bdi></span>
          <select value={sw1Pri} onChange={(e) => setSw1Pri(Number(e.target.value))}>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="ccna-stp-field">
          <span>أولوية <bdi dir="ltr">SW2 (MAC ..:02)</bdi></span>
          <select value={sw2Pri} onChange={(e) => setSw2Pri(Number(e.target.value))}>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="ccna-stp-field">
          <span>أولوية <bdi dir="ltr">SW3 (MAC ..:03)</bdi></span>
          <select value={sw3Pri} onChange={(e) => setSw3Pri(Number(e.target.value))}>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="ccna-stp-field">
          <span>وصلة <bdi dir="ltr">SW1–SW2</bdi></span>
          <select value={cost12} onChange={(e) => setCost12(Number(e.target.value))}>
            {COST_OPTIONS.map((o) => (
              <option key={o.cost} value={o.cost}>{o.label}</option>
            ))}
          </select>
        </label>
        <label className="ccna-stp-field">
          <span>وصلة <bdi dir="ltr">SW1–SW3</bdi></span>
          <select value={cost13} onChange={(e) => setCost13(Number(e.target.value))}>
            {COST_OPTIONS.map((o) => (
              <option key={o.cost} value={o.cost}>{o.label}</option>
            ))}
          </select>
        </label>
        <label className="ccna-stp-field">
          <span>وصلة <bdi dir="ltr">SW2–SW3</bdi></span>
          <select value={cost23} onChange={(e) => setCost23(Number(e.target.value))}>
            {COST_OPTIONS.map((o) => (
              <option key={o.cost} value={o.cost}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="ccna-stp-stage" dir="ltr">
        <svg viewBox="0 0 600 260" className="ccna-stp-svg" role="img" aria-label="STP 3-switch triangle topology">
          {/* Triangle Links */}
          <line x1={300} y1={56} x2={130} y2={205} stroke="var(--ccna-border)" strokeWidth={3} />
          <line x1={300} y1={56} x2={470} y2={205} stroke="var(--ccna-border)" strokeWidth={3} />
          <line x1={130} y1={205} x2={470} y2={205} stroke="var(--ccna-border)" strokeWidth={3} />

          {/* Link cost labels */}
          <text x={196} y={128} fill="var(--ccna-text-muted)" fontSize="11">Cost {cost12}</text>
          <text x={368} y={128} fill="var(--ccna-text-muted)" fontSize="11">Cost {cost13}</text>
          <text x={300} y={228} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="11">Cost {cost23}</text>

          {/* Port Role Badges */}
          {[
            { x: 248, y: 95, role: result.portRoles.sw1ToSw2 },
            { x: 174, y: 164, role: result.portRoles.sw2ToSw1 },
            { x: 352, y: 95, role: result.portRoles.sw1ToSw3 },
            { x: 426, y: 164, role: result.portRoles.sw3ToSw1 },
            { x: 205, y: 205, role: result.portRoles.sw2ToSw3 },
            { x: 395, y: 205, role: result.portRoles.sw3ToSw2 },
          ].map((badge, idx) => (
            <g key={idx} transform={`translate(${badge.x}, ${badge.y})`}>
              <rect x={-18} y={-11} width={36} height={22} rx={11} fill="var(--ccna-surface)" stroke={roleColor(badge.role)} strokeWidth={2} />
              <text x={0} y={4} textAnchor="middle" fill={roleColor(badge.role)} fontSize="10" fontWeight="700">
                {badge.role}
              </text>
            </g>
          ))}

          {/* Switches */}
          {[
            { sw: switches[0], x: 300, y: 48 },
            { sw: switches[1], x: 115, y: 205 },
            { sw: switches[2], x: 485, y: 205 },
          ].map(({ sw, x, y }) => {
            const isRoot = result.rootBridgeId === sw.id;
            return (
              <g key={sw.id} transform={`translate(${x}, ${y})`}>
                <rect
                  x={-68}
                  y={-28}
                  width={136}
                  height={56}
                  rx={10}
                  fill={isRoot ? 'var(--ccna-accent-soft)' : 'var(--ccna-surface-elevated)'}
                  stroke={isRoot ? 'var(--ccna-warning)' : 'var(--ccna-border)'}
                  strokeWidth={isRoot ? 2.5 : 1.5}
                />
                <text x={0} y={-6} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="12.5" fontWeight="700">
                  {sw.id} {isRoot ? '★ ROOT' : ''}
                </text>
                <text x={0} y={10} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="9.5">
                  Pri {sw.priority} | Cost {result.rootPathCost[sw.id]}
                </text>
                <text x={0} y={22} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="8.5">
                  {sw.mac}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="ccna-stp-legend">
        <span><strong style={{ color: 'var(--ccna-success)' }}>DP</strong> = Designated Port (Forwarding)</span>
        <span><strong style={{ color: 'var(--ccna-accent)' }}>RP</strong> = Root Port (Forwarding)</span>
        <span><strong style={{ color: 'var(--ccna-danger)' }}>ALT</strong> = Alternate Port (Discarding / Blocking)</span>
      </div>
    </section>
  );
}
