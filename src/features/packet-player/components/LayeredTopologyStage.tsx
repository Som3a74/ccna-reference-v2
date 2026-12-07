import { motion } from 'framer-motion';
import type {
  AnimationDefinition,
  AnimationStep,
} from '@/features/schema/animationSchema';

interface LayeredTopologyStageProps {
  animation: AnimationDefinition;
  activeStep: AnimationStep;
  stepIndex: number;
  pduColor: string;
  shouldReduceMotion: boolean;
}

const ACTOR_LABELS: Record<string, { label: string; role: string }> = {
  hostA: { label: 'Host A', role: 'المرسِل (Sender)' },
  switch: { label: 'Switch', role: 'Layer 2 Device' },
  router: { label: 'Router', role: 'Layer 3 Device' },
  hostB: { label: 'Host B', role: 'المستقبِل (Receiver)' },
};

const LAYER_SHORT_NAMES: Record<number, { code: string; name: string; colorVar: string }> = {
  7: { code: 'L7', name: 'Application', colorVar: 'var(--ccna-pdu-data)' },
  6: { code: 'L6', name: 'Presentation', colorVar: 'var(--ccna-pdu-data)' },
  5: { code: 'L5', name: 'Session', colorVar: 'var(--ccna-pdu-data)' },
  4: { code: 'L4', name: 'Transport', colorVar: 'var(--ccna-pdu-segment)' },
  3: { code: 'L3', name: 'Network', colorVar: 'var(--ccna-pdu-packet)' },
  2: { code: 'L2', name: 'Data Link', colorVar: 'var(--ccna-pdu-frame)' },
  1: { code: 'L1', name: 'Physical', colorVar: 'var(--ccna-pdu-bits)' },
};

export function LayeredTopologyStage({
  animation,
  activeStep,
  stepIndex,
  pduColor,
  shouldReduceMotion,
}: LayeredTopologyStageProps) {
  const hasLayers = Boolean(animation.actorLayers);
  const actorCount = animation.actors.length;
  const svgWidth = 760;
  const paddingX = 96;
  const spacing = actorCount > 1 ? (svgWidth - paddingX * 2) / (actorCount - 1) : 0;

  // Determine ordered unique layers across all actors (highest layer at top -> L1 at bottom)
  const allLayers = hasLayers
    ? Array.from(
        new Set(Object.values(animation.actorLayers ?? {}).flat())
      ).sort((a, b) => b - a)
    : [];

  const rowHeight = 36;
  const headerTop = 44;
  const layersTop = 74;
  const boxWidth = 128;
  const svgHeight = hasLayers ? layersTop + allLayers.length * rowHeight + 48 : 156;

  const activeActorId = activeStep.activeActor ?? activeStep.highlight[0] ?? animation.actors[0];
  const activeActorIndex = Math.max(0, animation.actors.indexOf(activeActorId));
  const activeActorX = paddingX + activeActorIndex * spacing;

  const getLayerY = (layerNum: number): number => {
    const rowIdx = allLayers.indexOf(layerNum);
    return rowIdx >= 0 ? layersTop + rowIdx * rowHeight + rowHeight / 2 : layersTop + rowHeight / 2;
  };

  const physicalY = hasLayers && allLayers.includes(1) ? getLayerY(1) : 82;
  const packetY =
    hasLayers && activeStep.activeLayer
      ? getLayerY(activeStep.activeLayer)
      : hasLayers
        ? physicalY
        : 28;

  const wireStartX = paddingX + boxWidth / 2;
  const wireEndX = svgWidth - paddingX - boxWidth / 2;

  return (
    <div className="ccna-player-stage" dir="ltr">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="ccna-player-svg"
        role="img"
        aria-label={`مخطط الطبقات وحركة البيانات — الخطوة ${stepIndex + 1}`}
      >
        {/* Physical link wire connecting L1 across all devices */}
        <line
          x1={hasLayers ? wireStartX : paddingX}
          y1={physicalY}
          x2={hasLayers ? wireEndX : svgWidth - paddingX}
          y2={physicalY}
          stroke={activeStep.operation === 'transmit' ? 'var(--ccna-pdu-bits)' : 'var(--ccna-border)'}
          strokeWidth={activeStep.operation === 'transmit' ? 4 : 3}
          strokeDasharray="7 5"
        />

        {/* Render each device & its OSI layer stack */}
        {animation.actors.map((actorId, index) => {
          const cx = paddingX + index * spacing;
          const meta = ACTOR_LABELS[actorId] ?? { label: actorId, role: '' };
          const isActorActive =
            actorId === activeActorId || activeStep.highlight.includes(actorId);
          const actorLayers = animation.actorLayers?.[actorId] ?? [];

          if (!hasLayers) {
            return (
              <g key={actorId} transform={`translate(${cx}, 82)`}>
                <rect
                  x={-52}
                  y={-28}
                  width={104}
                  height={56}
                  rx={10}
                  fill={isActorActive ? 'var(--ccna-accent-soft)' : 'var(--ccna-surface)'}
                  stroke={isActorActive ? 'var(--ccna-accent)' : 'var(--ccna-border)'}
                  strokeWidth={isActorActive ? 2.5 : 1.5}
                />
                <text x={0} y={-2} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="13" fontWeight="700">
                  {meta.label}
                </text>
                {meta.role && (
                  <text x={0} y={16} textAnchor="middle" fill="var(--ccna-text-muted)" fontSize="10.5">
                    {meta.role}
                  </text>
                )}
              </g>
            );
          }

          const highestLayerY =
            actorLayers.length > 0 ? getLayerY(Math.max(...actorLayers)) - rowHeight / 2 : layersTop;
          const lowestLayerY =
            actorLayers.length > 0 ? getLayerY(Math.min(...actorLayers)) + rowHeight / 2 : layersTop + rowHeight;

          return (
            <g key={actorId}>
              {/* Device outer frame */}
              <rect
                x={cx - boxWidth / 2 - 8}
                y={highestLayerY - 36}
                width={boxWidth + 16}
                height={lowestLayerY - highestLayerY + 46}
                rx={12}
                fill="var(--ccna-surface-elevated)"
                stroke={isActorActive ? 'var(--ccna-accent)' : 'var(--ccna-border)'}
                strokeWidth={isActorActive ? 2 : 1.2}
              />

              {/* Device title */}
              <text
                x={cx}
                y={highestLayerY - 19}
                textAnchor="middle"
                fill="var(--ccna-text-primary)"
                fontSize="12.5"
                fontWeight="700"
              >
                {meta.label}
              </text>
              <text
                x={cx}
                y={highestLayerY - 6}
                textAnchor="middle"
                fill="var(--ccna-text-muted)"
                fontSize="9.5"
              >
                {meta.role}
              </text>

              {/* Individual layers inside device */}
              {actorLayers.map((layerNum) => {
                const cy = getLayerY(layerNum);
                const layerMeta = LAYER_SHORT_NAMES[layerNum] ?? {
                  code: `L${layerNum}`,
                  name: `Layer ${layerNum}`,
                  colorVar: 'var(--ccna-accent)',
                };
                const isLayerActive =
                  actorId === activeActorId && activeStep.activeLayer === layerNum;

                return (
                  <g key={`${actorId}-L${layerNum}`}>
                    <rect
                      x={cx - boxWidth / 2}
                      y={cy - rowHeight / 2 + 3}
                      width={boxWidth}
                      height={rowHeight - 6}
                      rx={6}
                      fill={isLayerActive ? 'var(--ccna-accent-soft)' : 'var(--ccna-surface)'}
                      stroke={isLayerActive ? layerMeta.colorVar : 'var(--ccna-border)'}
                      strokeWidth={isLayerActive ? 2.4 : 1}
                    />
                    {/* Color bar on left of layer box */}
                    <rect
                      x={cx - boxWidth / 2 + 1}
                      y={cy - rowHeight / 2 + 4}
                      width={6}
                      height={rowHeight - 8}
                      rx={3}
                      fill={layerMeta.colorVar}
                      opacity={isLayerActive ? 1 : 0.45}
                    />
                    <text
                      x={cx - boxWidth / 2 + 16}
                      y={cy + 4}
                      textAnchor="start"
                      fill="var(--ccna-text-primary)"
                      fontSize="11"
                      fontWeight={isLayerActive ? '700' : '500'}
                    >
                      {layerMeta.code} {layerMeta.name}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Animated glowing PDU marker moving across layers & devices */}
        <motion.g
          initial={false}
          animate={{ x: activeActorX, y: packetY }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 220, damping: 24 }
          }
        >
          <rect
            x={hasLayers ? boxWidth / 2 - 42 : -38}
            y={-12}
            width={62}
            height={24}
            rx={12}
            fill={pduColor}
            stroke="var(--ccna-surface)"
            strokeWidth={2}
          />
          <text
            x={hasLayers ? boxWidth / 2 - 11 : -7}
            y={3.5}
            textAnchor="middle"
            fill="#0f172a"
            fontSize="10.5"
            fontWeight="700"
          >
            {activeStep.pdu.name}
          </text>
        </motion.g>

        {/* Action callout badge floating at top of active actor */}
        {activeStep.actionTag && (
          <motion.g
            initial={false}
            animate={{ x: activeActorX, y: headerTop - 22 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 250, damping: 26 }
            }
          >
            <rect
              x={-76}
              y={-13}
              width={152}
              height={24}
              rx={12}
              fill="var(--ccna-surface)"
              stroke={pduColor}
              strokeWidth={1.8}
            />
            <text
              x={0}
              y={3}
              textAnchor="middle"
              fill="var(--ccna-text-primary)"
              fontSize="10.5"
              fontWeight="700"
            >
              {activeStep.actionTag}
            </text>
          </motion.g>
        )}

        {/* Wire legend at very bottom */}
        {hasLayers && (
          <text
            x={svgWidth / 2}
            y={svgHeight - 12}
            textAnchor="middle"
            fill="var(--ccna-text-muted)"
            fontSize="10.5"
          >
            Host A (Encapsulation ↓)  ──▶  Switch (L2 MAC)  ──▶  Router (L3 IP & Rewrite L2)  ──▶  Host B (De-encapsulation ↑)
          </text>
        )}
      </svg>
    </div>
  );
}
