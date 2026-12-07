import { useState } from 'react';
import './LacpNegotiationSim.css';

type ChannelMode = 'active' | 'passive' | 'on';

const MODES: readonly ChannelMode[] = ['active', 'passive', 'on'];

function evaluateEtherChannel(a: ChannelMode, b: ChannelMode): {
  forms: boolean;
  labelAr: string;
  detailAr: string;
} {
  if (a === 'on' && b === 'on') {
    return {
      forms: true,
      labelAr: 'يعمل ✓ (Static EtherChannel)',
      detailAr: 'يتشكل التجميع الثابت بدون بروتوكول تفاوض (لا يُرسل LACP)، ويجب تطابق السرعة و Duplex و VLANs يدوياً.',
    };
  }
  if ((a === 'active' && (b === 'active' || b === 'passive')) || (b === 'active' && a === 'passive')) {
    return {
      forms: true,
      labelAr: 'يعمل ✓ (LACP — IEEE 802.1AX)',
      detailAr: 'يبدأ الطرف Active بإرسال رسائل LACPDU فيستجيب الطرف الآخر (Active أو Passive) ويتشكل الـ Port-Channel بنجاح.',
    };
  }
  if (a === 'passive' && b === 'passive') {
    return {
      forms: false,
      labelAr: 'لا يتشكل ✕ (كلاهما ينتظر)',
      detailAr: 'الوضع Passive ينتظر استلام رسائل LACP ولا يبدأ الإرسال؛ لذلك عند ضبط الطرفين على Passive لن يتفاوض أي منهما.',
    };
  }
  return {
    forms: false,
    labelAr: 'لا يتشكل ✕ (تعارض وضع التفاوض)',
    detailAr: 'الوضع On لا يرسل رسائل LACP، بينما الطرف الآخر ينتظر تفاوض LACP، فيفشل التجميع (وقد تُعلّق المنافذ أو تتسبب بحلقة).',
  };
}

export function LacpNegotiationSim() {
  const [sw1Mode, setSw1Mode] = useState<ChannelMode>('active');
  const [sw2Mode, setSw2Mode] = useState<ChannelMode>('passive');
  const outcome = evaluateEtherChannel(sw1Mode, sw2Mode);

  return (
    <section className="ccna-lacp-sim" aria-label="محاكي تفاوض EtherChannel LACP">
      <div className="ccna-lacp-grid">
        <div className="ccna-lacp-side">
          <strong dir="ltr">SW1 (channel-group 1 mode …)</strong>
          <div className="ccna-lacp-btns">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                className={`ccna-preset-btn ${sw1Mode === m ? 'is-active' : ''}`}
                onClick={() => setSw1Mode(m)}
              >
                <bdi dir="ltr">{m}</bdi>
              </button>
            ))}
          </div>
        </div>

        <div className="ccna-lacp-side">
          <strong dir="ltr">SW2 (channel-group 1 mode …)</strong>
          <div className="ccna-lacp-btns">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                className={`ccna-preset-btn ${sw2Mode === m ? 'is-active' : ''}`}
                onClick={() => setSw2Mode(m)}
              >
                <bdi dir="ltr">{m}</bdi>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={`ccna-lacp-result ${outcome.forms ? 'is-ok' : 'is-fail'}`} aria-live="polite">
        <strong>{outcome.labelAr}</strong>
        <p>{outcome.detailAr}</p>
      </div>
    </section>
  );
}
