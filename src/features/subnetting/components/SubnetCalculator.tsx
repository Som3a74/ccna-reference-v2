import { useId, useState } from 'react';
import { calculateIpv4Subnet } from '../utils/subnetCalculator';
import './SubnetCalculator.css';

const PRESETS = [
  { label: '192.168.10.45 /24', ip: '192.168.10.45', prefix: 24 },
  { label: '10.20.30.135 /26', ip: '10.20.30.135', prefix: 26 },
  { label: '172.16.5.9 /30', ip: '172.16.5.9', prefix: 30 },
  { label: '172.16.0.1 /31 (P2P)', ip: '172.16.0.1', prefix: 31 },
  { label: '198.51.100.7 /28', ip: '198.51.100.7', prefix: 28 },
] as const;

function BinaryBitRow({
  label,
  octets,
  prefixLength,
}: {
  label: string;
  octets: readonly string[];
  prefixLength: number;
}) {
  let bitIndex = 0;

  return (
    <div className="ccna-bin-row">
      <span className="ccna-bin-label">{label}</span>
      <div className="ccna-bin-octets" dir="ltr">
        {octets.map((octet, octetIdx) => (
          <span key={octetIdx} className="ccna-bin-octet">
            {octet.split('').map((bit, localIdx) => {
              const isNetworkBit = bitIndex < prefixLength;
              bitIndex += 1;
              return (
                <span
                  key={localIdx}
                  className={`ccna-bit ${isNetworkBit ? 'is-net' : 'is-host'}`}
                >
                  {bit}
                </span>
              );
            })}
            {octetIdx < 3 && <span className="ccna-bin-dot">.</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SubnetCalculator() {
  const [ipInput, setIpInput] = useState<string>('192.168.10.45');
  const [prefixLength, setPrefixLength] = useState<number>(26);
  const ipFieldId = useId();
  const prefixFieldId = useId();

  const result = calculateIpv4Subnet(ipInput, prefixLength);

  return (
    <section className="ccna-subnet-calc" aria-label="حاسبة تقسيم شبكات IPv4 بالعرض الثنائي">
      <div className="ccna-subnet-presets">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="ccna-preset-btn"
            onClick={() => {
              setIpInput(preset.ip);
              setPrefixLength(preset.prefix);
            }}
          >
            <bdi dir="ltr">{preset.label}</bdi>
          </button>
        ))}
      </div>

      <div className="ccna-subnet-inputs">
        <div className="ccna-field">
          <label htmlFor={ipFieldId}>
            عنوان <bdi dir="ltr">IPv4</bdi>
          </label>
          <input
            id={ipFieldId}
            type="text"
            dir="ltr"
            value={ipInput}
            onChange={(e) => setIpInput(e.target.value)}
            placeholder="192.168.10.45"
          />
        </div>

        <div className="ccna-field">
          <label htmlFor={prefixFieldId}>
            طول البادئة (<bdi dir="ltr">CIDR: /{prefixLength}</bdi>)
          </label>
          <input
            id={prefixFieldId}
            type="range"
            min={0}
            max={32}
            value={prefixLength}
            onChange={(e) => setPrefixLength(Number(e.target.value))}
          />
        </div>
      </div>

      {'error' in result ? (
        <p className="ccna-subnet-error" role="alert">
          {result.error}
        </p>
      ) : (
        <>
          <div className="ccna-subnet-grid">
            <div className="ccna-stat-box">
              <span>عنوان الشبكة (<bdi dir="ltr">Network ID</bdi>)</span>
              <strong dir="ltr">{result.networkAddress}/{result.prefixLength}</strong>
            </div>
            <div className="ccna-stat-box">
              <span>عنوان البث (<bdi dir="ltr">Broadcast</bdi>)</span>
              <strong dir="ltr">{result.broadcastAddress}</strong>
            </div>
            <div className="ccna-stat-box">
              <span>قناع الشبكة (<bdi dir="ltr">Subnet Mask</bdi>)</span>
              <strong dir="ltr">{result.subnetMask}</strong>
            </div>
            <div className="ccna-stat-box">
              <span>قناع البدل (<bdi dir="ltr">Wildcard Mask</bdi>)</span>
              <strong dir="ltr">{result.wildcardMask}</strong>
            </div>
            <div className="ccna-stat-box">
              <span>نطاق الأجهزة القابلة للاستخدام</span>
              <strong dir="ltr">
                {result.firstUsableHost} — {result.lastUsableHost}
              </strong>
            </div>
            <div className="ccna-stat-box">
              <span>عدد العناوين القابلة للاستخدام</span>
              <strong dir="ltr">{result.usableHosts.toLocaleString('en-US')}</strong>
            </div>
          </div>

          <div className="ccna-subnet-tags">
            <span className="ccna-tag">
              {result.isPrivateRfc1918
                ? `عنوان خاص: ${result.privateRangeLabel}`
                : 'عنوان عام (Public IPv4)'}
            </span>
            <span className="ccna-tag">
              إجمالي العناوين: <bdi dir="ltr">{result.totalAddresses.toLocaleString('en-US')}</bdi>
            </span>
          </div>

          {result.specialNoteAr && (
            <p className="ccna-subnet-note">{result.specialNoteAr}</p>
          )}

          <div className="ccna-binary-panel">
            <div className="ccna-bin-legend">
              <span>
                <span className="ccna-dot-net" /> بتات الشبكة (<bdi dir="ltr">{result.prefixLength} bits</bdi>)
              </span>
              <span>
                <span className="ccna-dot-host" /> بتات المضيف (<bdi dir="ltr">{32 - result.prefixLength} bits</bdi>)
              </span>
            </div>
            <BinaryBitRow label="IP" octets={result.ipBinaryOctets} prefixLength={result.prefixLength} />
            <BinaryBitRow label="Mask" octets={result.maskBinaryOctets} prefixLength={result.prefixLength} />
            <BinaryBitRow label="Network" octets={result.networkBinaryOctets} prefixLength={result.prefixLength} />
          </div>
        </>
      )}
    </section>
  );
}
