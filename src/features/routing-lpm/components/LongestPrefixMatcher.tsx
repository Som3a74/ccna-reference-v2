import { useId, useState } from 'react';
import { evaluateRouteLookup, type RouteEntry } from '../utils/routeLookup';
import './LongestPrefixMatcher.css';

const ROUTING_TABLE: readonly RouteEntry[] = [
  { id: 'def', code: 'S*', network: '0.0.0.0', prefixLength: 0, adminDistance: 1, metric: 0, nextHop: '203.0.113.1', outInterface: 'Gi0/0/0' },
  { id: 'sum16', code: 'S', network: '10.1.0.0', prefixLength: 16, adminDistance: 1, metric: 0, nextHop: '192.168.1.2', outInterface: 'Gi0/0/1' },
  { id: 'stat24', code: 'S', network: '10.1.1.0', prefixLength: 24, adminDistance: 1, metric: 0, nextHop: '192.168.2.2', outInterface: 'Gi0/0/2' },
  { id: 'ospf28', code: 'O', network: '10.1.1.48', prefixLength: 28, adminDistance: 110, metric: 20, nextHop: '192.168.3.2', outInterface: 'Gi0/0/3' },
  { id: 'conn24', code: 'C', network: '192.168.10.0', prefixLength: 24, adminDistance: 0, metric: 0, nextHop: 'Directly connected', outInterface: 'Gi0/0/4' },
];

const TEST_IPS = ['10.1.1.50', '10.1.1.100', '10.1.55.12', '192.168.10.25', '8.8.8.8'] as const;

export function LongestPrefixMatcher() {
  const [destIp, setDestIp] = useState<string>('10.1.1.50');
  const inputId = useId();
  const result = evaluateRouteLookup(destIp, ROUTING_TABLE);

  return (
    <section className="ccna-lpm-viz" aria-label="محاكي جدول التوجيه وأطول بادئة مطابقة">
      <div className="ccna-lpm-top">
        <div className="ccna-lpm-input-wrap">
          <label htmlFor={inputId}>
            عنوان <bdi dir="ltr">Destination IP</bdi> للاختبار:
          </label>
          <input
            id={inputId}
            type="text"
            dir="ltr"
            value={destIp}
            onChange={(e) => setDestIp(e.target.value)}
          />
        </div>
        <div className="ccna-lpm-presets">
          {TEST_IPS.map((ip) => (
            <button
              key={ip}
              type="button"
              className={`ccna-preset-btn ${destIp.trim() === ip ? 'is-active' : ''}`}
              onClick={() => setDestIp(ip)}
            >
              <bdi dir="ltr">{ip}</bdi>
            </button>
          ))}
        </div>
      </div>

      {'error' in result ? (
        <p className="ccna-lpm-error" role="alert">{result.error}</p>
      ) : (
        <>
          <div className="ccna-lpm-table-wrap" dir="ltr">
            <table className="ccna-lpm-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Prefix</th>
                  <th>[AD/Metric]</th>
                  <th>Next Hop</th>
                  <th>Interface</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {result.evaluations.map(({ route, isMatch, isWinner }) => (
                  <tr
                    key={route.id}
                    className={
                      isWinner
                        ? 'row-winner'
                        : isMatch
                          ? 'row-match'
                          : 'row-nomatch'
                    }
                  >
                    <td><strong>{route.code}</strong></td>
                    <td>{route.network}/{route.prefixLength}</td>
                    <td>[{route.adminDistance}/{route.metric}]</td>
                    <td>{route.nextHop}</td>
                    <td>{route.outInterface}</td>
                    <td>
                      {isWinner
                        ? '★ WINNER (LPM)'
                        : isMatch
                          ? 'Match (Shorter)'
                          : 'No Match'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="ccna-lpm-reason" aria-live="polite">
            {result.reasonAr}
          </p>
        </>
      )}
    </section>
  );
}
