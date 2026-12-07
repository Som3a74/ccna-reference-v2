import { useState } from 'react';
import './HsrpFailoverSim.css';

export function HsrpFailoverSim() {
  const [isR1Failed, setIsR1Failed] = useState<boolean>(false);

  return (
    <section className="ccna-hsrp-sim" aria-label="محاكي تعافي البوابة الافتراضية HSRP">
      <div className="ccna-hsrp-top">
        <div>
          <strong><bdi dir="ltr">Virtual Gateway (HSRP Group 10)</bdi>:</strong>{' '}
          <code dir="ltr">VIP 192.168.1.1</code> | <code dir="ltr">VMAC 0000.0c07.ac0a</code>
        </div>
        <button
          type="button"
          className={`ccna-btn ${isR1Failed ? 'ccna-btn-primary' : ''}`}
          onClick={() => setIsR1Failed((prev) => !prev)}
        >
          {isR1Failed ? 'استعادة R1 (Restore R1)' : 'محاكاة عطل R1 (Simulate Failure)'}
        </button>
      </div>

      <div className="ccna-hsrp-cards" dir="ltr">
        <div className={`ccna-hsrp-router ${isR1Failed ? 'is-down' : 'is-active'}`}>
          <strong>R1 (192.168.1.2)</strong>
          <span>Priority: 110</span>
          <span className="ccna-hsrp-badge">
            {isR1Failed ? 'DOWN (Offline)' : '★ ACTIVE (Owns VIP/VMAC)'}
          </span>
        </div>

        <div className={`ccna-hsrp-router ${isR1Failed ? 'is-active' : 'is-standby'}`}>
          <strong>R2 (192.168.1.3)</strong>
          <span>Priority: 100</span>
          <span className="ccna-hsrp-badge">
            {isR1Failed ? '★ ACTIVE (Took over VIP/VMAC)' : 'STANDBY (Listening)'}
          </span>
        </div>
      </div>

      <p className="ccna-hsrp-caption" aria-live="polite">
        {isR1Failed
          ? 'انقطعت رسائل Hello من R1 وانتهى مؤقت Hold (10 ثوانٍ افتراضياً)، فتولّى R2 فوراً دور Active واستلم العنوان الافتراضي 192.168.1.1 والـ Virtual MAC وأرسل Gratuitous ARP لتحديث المبدّل — دون أي تعديل على إعدادات الأجهزة الطرفية!'
          : 'في الحالة الطبيعية، يرسل Host A جميع حزمه إلى البوابة الافتراضية 192.168.1.1 فيستقبلها R1 (صاحب الأولوية الأعلى 110)، بينما يراقب R2 (Standby) رسائل Hello كل 3 ثوانٍ.'}
      </p>
    </section>
  );
}
