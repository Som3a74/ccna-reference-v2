import { useEffect, useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  SERVICE_FLOWS,
  type ServiceProtocolId,
} from '../data/serviceFlowsData';
import './NetworkServicesVisualizer.css';

const PROTOCOL_ORDER: readonly ServiceProtocolId[] = ['arp', 'dhcp', 'dns'];

export function NetworkServicesVisualizer() {
  const [protocolId, setProtocolId] = useState<ServiceProtocolId>('arp');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const rangeId = useId();

  const flow = SERVICE_FLOWS[protocolId];
  const activeStep = flow.steps[stepIndex] ?? flow.steps[0];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= flow.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2500);

    return () => window.clearInterval(timer);
  }, [isPlaying, flow.steps.length]);

  const selectProtocol = (nextId: ServiceProtocolId) => {
    setIsPlaying(false);
    setProtocolId(nextId);
    setStepIndex(0);
  };

  const svgWidth = 680;
  const paddingX = 110;
  const actorCount = flow.actors.length;
  const spacing = actorCount > 1 ? (svgWidth - paddingX * 2) / (actorCount - 1) : 0;
  const getActorX = (idx: number) => paddingX + idx * spacing;

  const startY = 82;
  const rowGap = 54;
  const svgHeight = startY + flow.steps.length * rowGap + 24;

  return (
    <section
      className="ccna-svc-viz"
      aria-label="محاكي بروتوكولات ARP و DHCP DORA و DNS"
    >
      <div className="ccna-svc-tabs" role="tablist" aria-label="اختر البروتوكول">
        {PROTOCOL_ORDER.map((id) => {
          const item = SERVICE_FLOWS[id];
          const isActive = id === protocolId;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`ccna-svc-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => selectProtocol(id)}
            >
              <bdi dir="ltr">{item.tabLabelEn}</bdi> — {item.tabLabelAr}
            </button>
          );
        })}
      </div>

      {/* Header strip */}
      <div className="ccna-svc-meta">
        <span
          className="ccna-svc-mode-badge"
          style={{ borderColor: activeStep.colorVar }}
        >
          <bdi dir="ltr">{activeStep.deliveryMode}</bdi>
        </span>
        <strong className="ccna-svc-msg-title">
          <bdi dir="ltr">{activeStep.messageType}</bdi>
        </strong>
        <span className="ccna-svc-step-count">
          الخطوة {stepIndex + 1} من {flow.steps.length}
        </span>
      </div>

      {/* SVG Sequence Diagram */}
      <div className="ccna-svc-stage" dir="ltr">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="ccna-svc-svg"
          role="img"
          aria-label={`${flow.tabLabelEn} step ${stepIndex + 1}`}
        >
          <defs>
            <marker
              id="svc-arrow"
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

          {/* Actors & lifelines */}
          {flow.actors.map((actor, idx) => {
            const cx = getActorX(idx);
            const isInvolved =
              idx === activeStep.fromIndex || idx === activeStep.toIndex;

            return (
              <g key={actor.id}>
                <rect
                  x={cx - 82}
                  y={12}
                  width={164}
                  height={44}
                  rx={8}
                  fill={isInvolved ? 'var(--ccna-accent-soft)' : 'var(--ccna-surface-elevated)'}
                  stroke={isInvolved ? 'var(--ccna-accent)' : 'var(--ccna-border)'}
                  strokeWidth={isInvolved ? 2 : 1.2}
                />
                <text x={cx} y={31} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="12" fontWeight="700">
                  {actor.title}
                </text>
                <text x={cx} y={47} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="9.5">
                  {actor.subtitle}
                </text>
                <line
                  x1={cx}
                  y1={56}
                  x2={cx}
                  y2={svgHeight - 14}
                  stroke="var(--ccna-border)"
                  strokeWidth={1.8}
                  strokeDasharray="5 5"
                />
              </g>
            );
          })}

          {/* Message arrows */}
          {flow.steps.map((step, idx) => {
            const isVisible = stepIndex >= idx;
            const isCurrent = stepIndex === idx;
            const y = startY + idx * rowGap + 18;
            const fromX = getActorX(step.fromIndex);
            const toX = getActorX(step.toIndex);
            const isSelf = step.fromIndex === step.toIndex;
            const midX = isSelf ? fromX + 120 : (fromX + toX) / 2;

            return (
              <g
                key={`${flow.id}-${step.id}`}
                opacity={isVisible ? (isCurrent ? 1 : 0.52) : 0.14}
                style={{ color: step.colorVar }}
              >
                {isSelf ? (
                  <rect
                    x={fromX - 88}
                    y={y - 12}
                    width={176}
                    height={26}
                    rx={13}
                    fill="var(--ccna-surface)"
                    stroke={step.colorVar}
                    strokeWidth={isCurrent ? 2 : 1.2}
                  />
                ) : (
                  <line
                    x1={fromX + (toX > fromX ? 8 : -8)}
                    y1={y}
                    x2={toX + (toX > fromX ? -10 : 10)}
                    y2={y + 8}
                    stroke={step.colorVar}
                    strokeWidth={isCurrent ? 3 : 2}
                    strokeDasharray={step.deliveryMode === 'Broadcast' ? '7 4' : undefined}
                    markerEnd="url(#svc-arrow)"
                  />
                )}

                <text
                  x={isSelf ? fromX : midX}
                  y={isSelf ? y + 4 : y - 8}
                  textAnchor="middle"
                  fill="var(--ccna-text-primary)"
                  fontSize="11"
                  fontWeight="700"
                >
                  {step.messageType}
                </text>

                {isCurrent && !isSelf && (
                  <motion.circle
                    key={`svc-dot-${flow.id}-${stepIndex}`}
                    r={6}
                    fill={step.colorVar}
                    initial={
                      shouldReduceMotion
                        ? { cx: toX + (toX > fromX ? -10 : 10), cy: y + 8 }
                        : { cx: fromX + (toX > fromX ? 8 : -8), cy: y }
                    }
                    animate={{ cx: toX + (toX > fromX ? -10 : 10), cy: y + 8 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { duration: 0.75, ease: 'easeInOut' }
                    }
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Packet detail bar */}
      <div className="ccna-svc-detail" dir="ltr">
        <code>{activeStep.detailLine}</code>
      </div>

      {/* Synchronized Arabic caption */}
      <p
        className="ccna-svc-caption"
        style={{ borderInlineStartColor: activeStep.colorVar }}
        aria-live="polite"
      >
        {activeStep.captionAr}
      </p>

      {/* Controls */}
      <div className="ccna-svc-controls">
        <div className="ccna-svc-btns">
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
              if (!isPlaying && stepIndex >= flow.steps.length - 1) setStepIndex(0);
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
              setStepIndex((p) => Math.min(flow.steps.length - 1, p + 1));
            }}
            disabled={stepIndex === flow.steps.length - 1}
          >
            التالي
          </button>
        </div>

        <div className="ccna-svc-scrubber">
          <label htmlFor={rangeId} className="sr-only">
            شريط خطوات {flow.tabLabelEn}
          </label>
          <input
            id={rangeId}
            type="range"
            min={0}
            max={flow.steps.length - 1}
            step={1}
            value={stepIndex}
            onChange={(e) => {
              setIsPlaying(false);
              setStepIndex(Number(e.target.value));
            }}
          />
        </div>
      </div>

      <footer className="ccna-svc-footer">
        <strong>المصدر:</strong>{' '}
        <a href={flow.rfcUrl} target="_blank" rel="noopener noreferrer">
          <bdi dir="ltr">{flow.rfcId}</bdi>
        </a>{' '}
        — <bdi dir="ltr">Tier 1 ({flow.rfcSection})</bdi>
      </footer>
    </section>
  );
}
