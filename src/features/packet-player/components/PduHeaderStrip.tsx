import { AnimatePresence, motion } from 'framer-motion';
import type { AnimationPdu } from '@/features/schema/animationSchema';

interface PduHeaderStripProps {
  pdu: AnimationPdu;
  pduColor: string;
  shouldReduceMotion: boolean;
}

function getHeaderColorVar(headerLabel: string): string {
  const lower = headerLabel.toLowerCase();
  if (lower.includes('bit') || lower.includes('1010')) return 'var(--ccna-pdu-bits)';
  if (lower.includes('eth') || lower.includes('fcs') || lower.includes('mac')) {
    return 'var(--ccna-pdu-frame)';
  }
  if (lower.includes('ip')) return 'var(--ccna-pdu-packet)';
  if (lower.includes('tcp') || lower.includes('udp')) return 'var(--ccna-pdu-segment)';
  return 'var(--ccna-pdu-data)';
}

export function PduHeaderStrip({
  pdu,
  pduColor,
  shouldReduceMotion,
}: PduHeaderStripProps) {
  return (
    <div className="ccna-player-pdu" dir="ltr" aria-label="PDU structure">
      <span className="ccna-player-pdu-label" style={{ borderColor: pduColor }}>
        PDU: {pdu.name}
      </span>
      <div className="ccna-player-headers">
        <AnimatePresence mode="popLayout" initial={false}>
          {pdu.headers.map((header) => {
            const chipColor = getHeaderColorVar(header);
            return (
              <motion.span
                key={header}
                layout={!shouldReduceMotion}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.85, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.85, y: 6 }}
                transition={{ duration: 0.22 }}
                className="ccna-player-header-chip"
                style={{ borderColor: chipColor }}
              >
                <span
                  className="ccna-header-dot"
                  style={{ backgroundColor: chipColor }}
                  aria-hidden="true"
                />
                {header}
              </motion.span>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
