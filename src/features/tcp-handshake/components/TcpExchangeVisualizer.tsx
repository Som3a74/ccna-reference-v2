import { useEffect, useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  TCP_HANDSHAKE_STEPS,
  TCP_TEARDOWN_STEPS,
  type TcpFlowMode,
} from '../data/tcpFlowsData';
import './TcpExchangeVisualizer.css';

export function TcpExchangeVisualizer() {
  const [mode, setMode] = useState<TcpFlowMode>('handshake');
  const [stepIndex, setStepIndex] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const rangeId = useId();

  const steps = mode === 'handshake' ? TCP_HANDSHAKE_STEPS : TCP_TEARDOWN_STEPS;
  const activeStep = steps[stepIndex] ?? steps[0];
  const messageSteps = steps.filter((s) => s.direction !== 'none');

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2400);

    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  const switchMode = (nextMode: TcpFlowMode) => {
    setIsPlaying(false);
    setMode(nextMode);
    setStepIndex(1);
  };

  const clientX = 130;
  const serverX = 510;
  const startY = 74;
  const rowGap = 56;
  const svgHeight = startY + messageSteps.length * rowGap + 28;

  return (
    <section
      className="ccna-tcp-viz"
      aria-label="محاكي تأسيس وإنهاء اتصال TCP"
    >
      <div className="ccna-tcp-tabs" role="tablist" aria-label="اختر نوع العملية">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'handshake'}
          className={`ccna-tcp-tab ${mode === 'handshake' ? 'is-active' : ''}`}
          onClick={() => switchMode('handshake')}
        >
          تأسيس الاتصال (<bdi dir="ltr">3-Way Handshake</bdi>)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'teardown'}
          className={`ccna-tcp-tab ${mode === 'teardown' ? 'is-active' : ''}`}
          onClick={() => switchMode('teardown')}
        >
          إنهاء الاتصال (<bdi dir="ltr">4-Way Teardown</bdi>)
        </button>
      </div>

      {/* Live State Bar */}
      <div className="ccna-tcp-states" dir="ltr">
        <div className="ccna-state-card">
          <span className="ccna-state-host">Client (Host A)</span>
          <strong className="ccna-state-value">{activeStep.clientState}</strong>
        </div>
        <span className="ccna-state-step" dir="rtl">
          الخطوة {stepIndex + 1} من {steps.length}
        </span>
        <div className="ccna-state-card">
          <span className="ccna-state-host">Server (Host B)</span>
          <strong className="ccna-state-value">{activeStep.serverState}</strong>
        </div>
      </div>

      {/* Sequence Diagram SVG */}
      <div className="ccna-tcp-stage" dir="ltr">
        <svg
          viewBox={`0 0 640 ${svgHeight}`}
          className="ccna-tcp-svg"
          role="img"
          aria-label={`TCP ${mode} sequence diagram step ${stepIndex + 1}`}
        >
          <defs>
            <marker
              id="tcp-arrow-right"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
            </marker>
          </defs>

          {/* Host header boxes */}
          <rect x={clientX - 65} y={12} width={130} height={36} rx={8} fill="var(--ccna-surface-elevated)" stroke="var(--ccna-accent)" strokeWidth={1.6} />
          <text x={clientX} y={35} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="13" fontWeight="700">
            Client
          </text>

          <rect x={serverX - 65} y={12} width={130} height={36} rx={8} fill="var(--ccna-surface-elevated)" stroke="var(--ccna-accent)" strokeWidth={1.6} />
          <text x={serverX} y={35} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="13" fontWeight="700">
            Server
          </text>

          {/* Lifelines */}
          <line x1={clientX} y1={48} x2={clientX} y2={svgHeight - 16} stroke="var(--ccna-border)" strokeWidth={2} strokeDasharray="5 5" />
          <line x1={serverX} y1={48} x2={serverX} y2={svgHeight - 16} stroke="var(--ccna-border)" strokeWidth={2} strokeDasharray="5 5" />

          {/* Exchange arrows */}
          {messageSteps.map((msgStep, msgIndex) => {
            const actualStepIndex = msgIndex + 1;
            const isVisible = stepIndex >= actualStepIndex;
            const isCurrent = stepIndex === actualStepIndex;
            const y = startY + msgIndex * rowGap + 20;
            const isC2S = msgStep.direction === 'client-to-server';
            const fromX = isC2S ? clientX + 8 : serverX - 8;
            const toX = isC2S ? serverX - 10 : clientX + 10;

            return (
              <g
                key={`${mode}-${msgStep.id}`}
                opacity={isVisible ? (isCurrent ? 1 : 0.55) : 0.14}
                style={{ color: msgStep.colorVar }}
              >
                <line
                  x1={fromX}
                  y1={y}
                  x2={toX}
                  y2={y + 12}
                  stroke={msgStep.colorVar}
                  strokeWidth={isCurrent ? 3 : 2}
                  markerEnd="url(#tcp-arrow-right)"
                />

                {/* Label pill centered above arrow */}
                <rect
                  x={220}
                  y={y - 20}
                  width={200}
                  height={24}
                  rx={12}
                  fill="var(--ccna-surface)"
                  stroke={isCurrent ? msgStep.colorVar : 'var(--ccna-border)'}
                  strokeWidth={isCurrent ? 1.8 : 1}
                />
                <text
                  x={320}
                  y={y - 4}
                  textAnchor="middle"
                  fill="var(--ccna-text-primary)"
                  fontSize="11"
                  fontWeight="700"
                >
                  [{msgStep.flags}] {msgStep.seqAckLabel}
                </text>

                {/* Animated packet dot on active arrow */}
                {isCurrent && (
                  <motion.circle
                    key={`dot-${mode}-${stepIndex}`}
                    r={6}
                    fill={msgStep.colorVar}
                    initial={shouldReduceMotion ? { cx: toX, cy: y + 12 } : { cx: fromX, cy: y }}
                    animate={{ cx: toX, cy: y + 12 }}
                    transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.75, ease: 'easeInOut' }}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Synchronized Arabic Caption */}
      <p
        className="ccna-tcp-caption"
        style={{ borderInlineStartColor: activeStep.colorVar }}
        aria-live="polite"
      >
        {activeStep.captionAr}
      </p>

      {/* Controls */}
      <div className="ccna-tcp-controls">
        <div className="ccna-tcp-btns">
          <button
            type="button"
            className="ccna-btn"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((p) => Math.max(0, p - 1));
            }}
            disabled={stepIndex === 0}
          >
            السابق
          </button>
          <button
            type="button"
            className="ccna-btn ccna-btn-primary"
            onClick={() => {
              if (!isPlaying && stepIndex >= steps.length - 1) setStepIndex(0);
              setIsPlaying((p) => !p);
            }}
          >
            {isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
          </button>
          <button
            type="button"
            className="ccna-btn"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((p) => Math.min(steps.length - 1, p + 1));
            }}
            disabled={stepIndex === steps.length - 1}
          >
            التالي
          </button>
        </div>

        <div className="ccna-tcp-scrubber">
          <label htmlFor={rangeId} className="sr-only">
            شريط خطوات TCP
          </label>
          <input
            id={rangeId}
            type="range"
            min={0}
            max={steps.length - 1}
            step={1}
            value={stepIndex}
            onChange={(e) => {
              setIsPlaying(false);
              setStepIndex(Number(e.target.value));
            }}
          />
        </div>
      </div>

      <footer className="ccna-tcp-footer">
        <strong>المصدر:</strong>{' '}
        <a
          href="https://www.rfc-editor.org/rfc/rfc9293"
          target="_blank"
          rel="noopener noreferrer"
        >
          <bdi dir="ltr">RFC 9293</bdi>
        </a>{' '}
        — <bdi dir="ltr">Tier 1 ({activeStep.rfcSection})</bdi>
      </footer>
    </section>
  );
}
