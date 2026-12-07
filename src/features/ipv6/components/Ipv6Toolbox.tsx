import { useId, useState } from 'react';
import { analyzeIpv6, macToModifiedEui64 } from '../utils/ipv6Tools';
import './Ipv6Toolbox.css';

const IPV6_PRESETS = [
  '2001:0db8:0000:0000:0000:ff00:0042:8329',
  'fe80:0000:0000:0000:021a:2bff:fe3c:4d5e',
  'fd00:0010:0000:0000:0000:0000:0000:0001',
  'ff02:0000:0000:0000:0000:0000:0000:0005',
] as const;

export function Ipv6Toolbox() {
  const [tab, setTab] = useState<'compress' | 'eui64'>('compress');
  const [ipv6Input, setIpv6Input] = useState<string>(IPV6_PRESETS[0]);
  const [macInput, setMacInput] = useState<string>('00:1a:2b:3c:4d:5e');
  const ipv6Id = useId();
  const macId = useId();

  const ipv6Res = analyzeIpv6(ipv6Input);
  const euiRes = macToModifiedEui64(macInput);

  return (
    <section className="ccna-ipv6-box" aria-label="أدوات IPv6 التفاعلية">
      <div className="ccna-ipv6-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'compress'}
          className={`ccna-ipv6-tab ${tab === 'compress' ? 'is-active' : ''}`}
          onClick={() => setTab('compress')}
        >
          ضغط وتوسيع وتصنيف <bdi dir="ltr">IPv6 (RFC 5952)</bdi>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'eui64'}
          className={`ccna-ipv6-tab ${tab === 'eui64' ? 'is-active' : ''}`}
          onClick={() => setTab('eui64')}
        >
          حاسبة <bdi dir="ltr">Modified EUI-64</bdi>
        </button>
      </div>

      {tab === 'compress' ? (
        <div className="ccna-ipv6-panel">
          <div className="ccna-ipv6-presets">
            {IPV6_PRESETS.map((sample) => (
              <button
                key={sample}
                type="button"
                className="ccna-preset-btn"
                onClick={() => setIpv6Input(sample)}
              >
                <bdi dir="ltr">{sample.slice(0, 14)}…</bdi>
              </button>
            ))}
          </div>

          <label className="ccna-ipv6-field" htmlFor={ipv6Id}>
            <span>أدخل عنوان <bdi dir="ltr">IPv6</bdi> (مضغوطاً أو كاملاً):</span>
            <input
              id={ipv6Id}
              type="text"
              dir="ltr"
              value={ipv6Input}
              onChange={(e) => setIpv6Input(e.target.value)}
            />
          </label>

          {'error' in ipv6Res ? (
            <p className="ccna-ipv6-error" role="alert">{ipv6Res.error}</p>
          ) : (
            <div className="ccna-ipv6-results">
              <div className="ccna-ipv6-card">
                <span>الصيغة المضغوطة القياسية (<bdi dir="ltr">RFC 5952</bdi>)</span>
                <strong dir="ltr">{ipv6Res.compressed}</strong>
              </div>
              <div className="ccna-ipv6-card">
                <span>الصيغة الكاملة (128 بت)</span>
                <strong dir="ltr">{ipv6Res.expanded}</strong>
              </div>
              <div className="ccna-ipv6-card">
                <span>نوع العنوان (<bdi dir="ltr">Address Type</bdi>)</span>
                <strong>{ipv6Res.addressTypeAr} — <bdi dir="ltr">{ipv6Res.addressTypeEn}</bdi></strong>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="ccna-ipv6-panel">
          <label className="ccna-ipv6-field" htmlFor={macId}>
            <span>أدخل عنوان <bdi dir="ltr">MAC</bdi> (48-bit):</span>
            <input
              id={macId}
              type="text"
              dir="ltr"
              value={macInput}
              onChange={(e) => setMacInput(e.target.value)}
              placeholder="00:1a:2b:3c:4d:5e"
            />
          </label>

          {'error' in euiRes ? (
            <p className="ccna-ipv6-error" role="alert">{euiRes.error}</p>
          ) : (
            <div className="ccna-ipv6-results">
              <div className="ccna-ipv6-card">
                <span>1) إدراج <bdi dir="ltr">FFFE</bdi> في المنتصف</span>
                <strong dir="ltr">{euiRes.withFffe}</strong>
              </div>
              <div className="ccna-ipv6-card">
                <span>2) عكس البت السابع (<bdi dir="ltr">U/L Bit</bdi>) في البايت الأول</span>
                <strong dir="ltr">{euiRes.flippedByteBefore} → {euiRes.flippedByteAfter}</strong>
              </div>
              <div className="ccna-ipv6-card">
                <span>3) معرّف الواجهة (<bdi dir="ltr">64-bit Interface ID</bdi>)</span>
                <strong dir="ltr">{euiRes.interfaceId}</strong>
              </div>
              <div className="ccna-ipv6-card">
                <span>عنوان <bdi dir="ltr">Link-Local</bdi> الناتج</span>
                <strong dir="ltr">{euiRes.linkLocalAddress}</strong>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
