import { useId, useState } from 'react';
import { evaluateAcl, type AclRule } from '../utils/aclMatcher';
import './NatAclVisualizer.css';

const DEMO_ACL: readonly AclRule[] = [
  {
    seq: 10,
    action: 'deny',
    protocol: 'tcp',
    srcIp: '192.168.10.5',
    srcWildcard: '0.0.0.0',
    dstPort: 22,
    displayText: '10 deny tcp host 192.168.10.5 any eq 22',
  },
  {
    seq: 20,
    action: 'permit',
    protocol: 'tcp',
    srcIp: '192.168.10.0',
    srcWildcard: '0.0.0.255',
    dstPort: 22,
    displayText: '20 permit tcp 192.168.10.0 0.0.0.255 any eq 22',
  },
  {
    seq: 30,
    action: 'permit',
    protocol: 'tcp',
    srcIp: '0.0.0.0',
    srcWildcard: '255.255.255.255',
    dstPort: 443,
    displayText: '30 permit tcp any any eq 443',
  },
  {
    seq: 40,
    action: 'permit',
    protocol: 'icmp',
    srcIp: '192.168.10.0',
    srcWildcard: '0.0.0.255',
    displayText: '40 permit icmp 192.168.10.0 0.0.0.255 any',
  },
];

export function NatAclVisualizer() {
  const [tab, setTab] = useState<'acl' | 'nat'>('acl');
  const [srcIp, setSrcIp] = useState<string>('192.168.10.5');
  const [protocol, setProtocol] = useState<'tcp' | 'udp' | 'icmp'>('tcp');
  const [dstPort, setDstPort] = useState<number>(22);
  const [natHost, setNatHost] = useState<'pc1' | 'pc2'>('pc1');
  const srcInputId = useId();

  const aclResult = evaluateAcl(
    { srcIp, protocol, dstPort: protocol === 'icmp' ? undefined : dstPort },
    DEMO_ACL
  );

  return (
    <section className="ccna-natacl-viz" aria-label="محاكي NAT/PAT ومطابقة ACL">
      <div className="ccna-natacl-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'acl'}
          className={`ccna-natacl-tab ${tab === 'acl' ? 'is-active' : ''}`}
          onClick={() => setTab('acl')}
        >
          مطابقة <bdi dir="ltr">ACL</bdi> من الأعلى للأسفل
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'nat'}
          className={`ccna-natacl-tab ${tab === 'nat' ? 'is-active' : ''}`}
          onClick={() => setTab('nat')}
        >
          ترجمة العناوين <bdi dir="ltr">NAT / PAT (Overload)</bdi>
        </button>
      </div>

      {tab === 'acl' ? (
        <div className="ccna-acl-panel">
          <div className="ccna-acl-controls">
            <label className="ccna-acl-field">
              <span><bdi dir="ltr">Source IP</bdi></span>
              <input
                id={srcInputId}
                type="text"
                dir="ltr"
                value={srcIp}
                onChange={(e) => setSrcIp(e.target.value)}
              />
            </label>
            <label className="ccna-acl-field">
              <span>البروتوكول</span>
              <select
                value={protocol}
                onChange={(e) => setProtocol(e.target.value as 'tcp' | 'udp' | 'icmp')}
              >
                <option value="tcp">TCP</option>
                <option value="udp">UDP</option>
                <option value="icmp">ICMP</option>
              </select>
            </label>
            {protocol !== 'icmp' && (
              <label className="ccna-acl-field">
                <span>المنفذ الوجهة (<bdi dir="ltr">Dst Port</bdi>)</span>
                <select value={dstPort} onChange={(e) => setDstPort(Number(e.target.value))}>
                  <option value={22}>22 (SSH)</option>
                  <option value={443}>443 (HTTPS)</option>
                  <option value={80}>80 (HTTP)</option>
                  <option value={53}>53 (DNS)</option>
                </select>
              </label>
            )}
          </div>

          {'error' in aclResult ? (
            <p className="ccna-acl-error">{aclResult.error}</p>
          ) : (
            <>
              <div className="ccna-acl-rules" dir="ltr">
                {aclResult.trace.map((step) => (
                  <div
                    key={String(step.seq)}
                    className={`ccna-ace-row ${
                      step.matched
                        ? step.action === 'permit'
                          ? 'ace-permit'
                          : 'ace-deny'
                        : step.checked
                          ? 'ace-checked'
                          : 'ace-skipped'
                    }`}
                  >
                    <code>{step.displayText}</code>
                    <span className="ccna-ace-status">
                      {step.matched
                        ? step.action === 'permit'
                          ? '✓ MATCH — PERMIT'
                          : '✕ MATCH — DENY'
                        : step.checked
                          ? 'No match'
                          : 'Skipped'}
                    </span>
                  </div>
                ))}
              </div>
              <p className="ccna-acl-summary" aria-live="polite">
                النتيجة النهائية:{' '}
                <strong>
                  {aclResult.finalAction === 'permit' ? 'سماح (PERMIT)' : 'رفض (DENY)'}
                </strong>{' '}
                عند السطر{' '}
                <bdi dir="ltr">
                  {aclResult.matchedSeq === 'implicit' ? 'Implicit deny ip any any' : `Seq ${aclResult.matchedSeq}`}
                </bdi>
                .
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="ccna-nat-panel">
          <div className="ccna-nat-switcher">
            <button
              type="button"
              className={`ccna-preset-btn ${natHost === 'pc1' ? 'is-active' : ''}`}
              onClick={() => setNatHost('pc1')}
            >
              حزمة من <bdi dir="ltr">PC1 (192.168.1.10:50001)</bdi>
            </button>
            <button
              type="button"
              className={`ccna-preset-btn ${natHost === 'pc2' ? 'is-active' : ''}`}
              onClick={() => setNatHost('pc2')}
            >
              حزمة من <bdi dir="ltr">PC2 (192.168.1.20:50001)</bdi>
            </button>
          </div>

          <div className="ccna-nat-flow" dir="ltr">
            <div className="ccna-nat-box">
              <span className="ccna-nat-label">Inside Local (Private)</span>
              <strong>{natHost === 'pc1' ? '192.168.1.10:50001' : '192.168.1.20:50001'}</strong>
            </div>
            <span className="ccna-nat-arrow">── PAT Router ──▶</span>
            <div className="ccna-nat-box is-translated">
              <span className="ccna-nat-label">Inside Global (Public)</span>
              <strong>{natHost === 'pc1' ? '203.0.113.5:50001' : '203.0.113.5:50002'}</strong>
            </div>
            <span className="ccna-nat-arrow">── Internet ──▶</span>
            <div className="ccna-nat-box">
              <span className="ccna-nat-label">Outside Global</span>
              <strong>198.51.100.80:443</strong>
            </div>
          </div>

          <p className="ccna-acl-summary">
            لاحظ أن الجهازين استخدما نفس المنفذ المصدر `50001` داخلياً، فغيّر موجّه <bdi dir="ltr">PAT (NAPT — RFC 3022)</bdi> منفذ <bdi dir="ltr">PC2</bdi> إلى `50002` على نفس العنوان العام `203.0.113.5` لتمييز الردود العائدة من الإنترنت.
          </p>
        </div>
      )}
    </section>
  );
}
