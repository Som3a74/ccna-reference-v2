import { useEffect, useId, useMemo, useState, type KeyboardEvent } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { AnimationDefinition, StepOperation } from '@/features/schema/animationSchema';
import type { SourceCitation } from '@/features/schema/sourceSchema';
import { LayeredTopologyStage } from './LayeredTopologyStage';
import { PduHeaderStrip } from './PduHeaderStrip';
import './PacketPlayer.css';

export interface PacketPlayerProps {
  animation: AnimationDefinition;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;
const BASE_STEP_INTERVAL_MS = 2600;

const OPERATION_LABELS: Record<StepOperation, string> = {
  encapsulate: 'تغليف ↓ (Encapsulation)',
  transmit: 'إرسال عبر الوسط → (Bits on Wire)',
  switch: 'تبديل الطبقة الثانية (Layer 2 Switch)',
  route: 'توجيه الطبقة الثالثة وإعادة تغليف L2 (Router)',
  decapsulate: 'فك التغليف ↑ (De-encapsulation)',
  deliver: 'تسليم البيانات ✓ (Delivered)',
};

function getPduColorVar(pduName: string): string {
  const normalized = pduName.toLowerCase();
  if (normalized.includes('segment') || normalized.includes('datagram')) {
    return 'var(--ccna-pdu-segment)';
  }
  if (normalized.includes('packet')) {
    return 'var(--ccna-pdu-packet)';
  }
  if (normalized.includes('frame')) {
    return 'var(--ccna-pdu-frame)';
  }
  if (normalized.includes('bit')) {
    return 'var(--ccna-pdu-bits)';
  }
  return 'var(--ccna-pdu-data)';
}

function collectUniqueSources(animation: AnimationDefinition): SourceCitation[] {
  const seen = new Map<string, SourceCitation>();
  for (const step of animation.steps) {
    for (const source of step.sources) {
      const key = `${source.id}|${source.section}|${source.url}`;
      if (!seen.has(key)) {
        seen.set(key, source);
      }
    }
  }
  return Array.from(seen.values());
}

export function PacketPlayer({ animation }: PacketPlayerProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const scrubberId = useId();

  const totalSteps = animation.steps.length;
  const activeStep = animation.steps[currentStepIndex] ?? animation.steps[0];
  const uniqueSources = useMemo(() => collectUniqueSources(animation), [animation]);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const delayMs = Math.round(BASE_STEP_INTERVAL_MS / playbackSpeed);
    const timerId = window.setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delayMs);

    return () => window.clearInterval(timerId);
  }, [isPlaying, playbackSpeed, totalSteps]);

  const goToPreviousStep = () => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  };

  const goToNextStep = () => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
  };

  const togglePlayPause = () => {
    if (!isPlaying && currentStepIndex >= totalSteps - 1) {
      setCurrentStepIndex(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === ' ' || event.key === 'Enter') {
      if ((event.target as HTMLElement).tagName === 'INPUT') {
        return;
      }
      event.preventDefault();
      togglePlayPause();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToPreviousStep();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToNextStep();
    }
  };

  const pduColor = getPduColorVar(activeStep.pdu.name);

  return (
    <section
      className="ccna-player"
      aria-label={animation.title ?? animation.id}
      onKeyDown={handleKeyDown}
    >
      {animation.title && (
        <header className="ccna-player-header">
          <h3 className="ccna-player-title">{animation.title}</h3>
          <div className="ccna-player-badges">
            {activeStep.operation && (
              <span className="ccna-player-op-badge">
                {OPERATION_LABELS[activeStep.operation]}
              </span>
            )}
            <span className="ccna-player-step-badge">
              الخطوة {currentStepIndex + 1} من {totalSteps}
            </span>
          </div>
        </header>
      )}

      {/* Visual Layered Topology Stage */}
      <LayeredTopologyStage
        animation={animation}
        activeStep={activeStep}
        stepIndex={currentStepIndex}
        pduColor={pduColor}
        shouldReduceMotion={shouldReduceMotion}
      />

      {/* Animated PDU Header Stack */}
      <PduHeaderStrip
        pdu={activeStep.pdu}
        pduColor={pduColor}
        shouldReduceMotion={shouldReduceMotion}
      />

      {/* Synchronized Arabic Step Caption */}
      <p
        className="ccna-player-caption"
        style={{ borderInlineStartColor: pduColor }}
        aria-live="polite"
      >
        {activeStep.caption}
      </p>

      {/* Playback Controls */}
      <div className="ccna-player-controls">
        <div className="ccna-player-buttons">
          <button
            type="button"
            className="ccna-btn"
            onClick={goToPreviousStep}
            disabled={currentStepIndex === 0}
            aria-label="الخطوة السابقة"
          >
            السابق
          </button>
          <button
            type="button"
            className="ccna-btn ccna-btn-primary"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
          >
            {isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
          </button>
          <button
            type="button"
            className="ccna-btn"
            onClick={goToNextStep}
            disabled={currentStepIndex === totalSteps - 1}
            aria-label="الخطوة التالية"
          >
            التالي
          </button>
        </div>

        <div className="ccna-player-scrubber">
          <label htmlFor={scrubberId} className="sr-only">
            شريط التقدم بين الخطوات
          </label>
          <input
            id={scrubberId}
            type="range"
            min={0}
            max={totalSteps - 1}
            step={1}
            value={currentStepIndex}
            onChange={(event) => {
              setIsPlaying(false);
              setCurrentStepIndex(Number(event.target.value));
            }}
          />
        </div>

        <div className="ccna-player-speed" role="group" aria-label="سرعة التشغيل">
          {SPEED_OPTIONS.map((speed) => (
            <button
              key={speed}
              type="button"
              className={`ccna-speed-btn ${playbackSpeed === speed ? 'is-active' : ''}`}
              onClick={() => setPlaybackSpeed(speed)}
              aria-pressed={playbackSpeed === speed}
            >
              <bdi dir="ltr">{speed}x</bdi>
            </button>
          ))}
        </div>
      </div>

      {/* Sources Footer */}
      <footer className="ccna-player-sources">
        <strong>المصادر:</strong>
        <ul>
          {uniqueSources.map((source) => (
            <li key={`${source.id}-${source.section}`}>
              {source.url.startsWith('http') ? (
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  <bdi dir="ltr">{source.id}</bdi>
                </a>
              ) : (
                <bdi dir="ltr">{source.id}</bdi>
              )}{' '}
              — <bdi dir="ltr">Tier {source.tier}</bdi> ({' '}
              <bdi dir="ltr">{source.section}</bdi> )
            </li>
          ))}
        </ul>
      </footer>
    </section>
  );
}
