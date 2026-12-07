import type { OsiLayerInfo } from '../data/osiLayersData';
import { OSI_LAYERS } from '../data/osiLayersData';

interface InteractionDiagramProps {
  selectedLayer: OsiLayerInfo;
}

export function InteractionDiagram({ selectedLayer }: InteractionDiagramProps) {
  const rowHeight = 30;
  const topOffset = 38;
  const hostAX = 40;
  const hostBX = 420;
  const boxWidth = 140;

  const selectedIndex = OSI_LAYERS.findIndex((l) => l.number === selectedLayer.number);
  const selectedY = topOffset + selectedIndex * rowHeight + rowHeight / 2;

  return (
    <div className="ccna-interaction-box">
      <div className="ccna-interaction-legend">
        <div className="ccna-legend-item">
          <span className="ccna-legend-swatch ccna-swatch-same" aria-hidden="true" />
          <span>
            <strong>Same-layer interaction</strong> (التفاعل بين نفس الطبقة): تواصل منطقي بين
            الطبقة <bdi dir="ltr">L{selectedLayer.number}</bdi> في{' '}
            <bdi dir="ltr">Host A</bdi> ونظيرتها في <bdi dir="ltr">Host B</bdi> عبر ترويسة
            البروتوكول.
          </span>
        </div>
        <div className="ccna-legend-item">
          <span className="ccna-legend-swatch ccna-swatch-adj" aria-hidden="true" />
          <span>
            <strong>Adjacent-layer interaction</strong> (التفاعل بين الطبقات المتجاورة): تقديم
            الخدمة وتمرير <bdi dir="ltr">PDU</bdi> عمودياً بين الطبقة{' '}
            <bdi dir="ltr">(N)</bdi> والطبقة <bdi dir="ltr">(N-1)</bdi> على الجهاز نفسه.
          </span>
        </div>
      </div>

      <div className="ccna-interaction-svg-wrap" dir="ltr">
        <svg
          viewBox="0 0 600 264"
          className="ccna-interaction-svg"
          role="img"
          aria-label={`Same-layer and Adjacent-layer interaction for Layer ${selectedLayer.number} ${selectedLayer.nameEn}`}
        >
          <defs>
            <marker
              id="arrow-same"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ccna-accent)" />
            </marker>
            <marker
              id="arrow-adj"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ccna-warning)" />
            </marker>
          </defs>

          {/* Column titles */}
          <text x={hostAX + boxWidth / 2} y={22} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="13" fontWeight="700">
            Host A (Sender)
          </text>
          <text x={hostBX + boxWidth / 2} y={22} textAnchor="middle" fill="var(--ccna-text-primary)" fontSize="13" fontWeight="700">
            Host B (Receiver)
          </text>

          {/* Layer stacks */}
          {OSI_LAYERS.map((layer, index) => {
            const y = topOffset + index * rowHeight;
            const isSelected = layer.number === selectedLayer.number;

            return (
              <g key={layer.number}>
                {/* Host A layer */}
                <rect
                  x={hostAX}
                  y={y + 2}
                  width={boxWidth}
                  height={rowHeight - 4}
                  rx={5}
                  fill={isSelected ? 'var(--ccna-accent-soft)' : 'var(--ccna-surface)'}
                  stroke={isSelected ? 'var(--ccna-accent)' : 'var(--ccna-border)'}
                  strokeWidth={isSelected ? 2 : 1}
                />
                <text
                  x={hostAX + boxWidth / 2}
                  y={y + 19}
                  textAnchor="middle"
                  fill="var(--ccna-text-primary)"
                  fontSize="11.5"
                  fontWeight={isSelected ? '700' : '500'}
                >
                  L{layer.number} {layer.nameEn}
                </text>

                {/* Host B layer */}
                <rect
                  x={hostBX}
                  y={y + 2}
                  width={boxWidth}
                  height={rowHeight - 4}
                  rx={5}
                  fill={isSelected ? 'var(--ccna-accent-soft)' : 'var(--ccna-surface)'}
                  stroke={isSelected ? 'var(--ccna-accent)' : 'var(--ccna-border)'}
                  strokeWidth={isSelected ? 2 : 1}
                />
                <text
                  x={hostBX + boxWidth / 2}
                  y={y + 19}
                  textAnchor="middle"
                  fill="var(--ccna-text-primary)"
                  fontSize="11.5"
                  fontWeight={isSelected ? '700' : '500'}
                >
                  L{layer.number} {layer.nameEn}
                </text>
              </g>
            );
          })}

          {/* Same-layer logical peer-to-peer line */}
          <line
            x1={hostAX + boxWidth + 4}
            y1={selectedY}
            x2={hostBX - 4}
            y2={selectedY}
            stroke="var(--ccna-accent)"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            markerStart="url(#arrow-same)"
            markerEnd="url(#arrow-same)"
          />
          <rect
            x={210}
            y={selectedY - 12}
            width={180}
            height={22}
            rx={11}
            fill="var(--ccna-surface-elevated)"
            stroke="var(--ccna-accent)"
            strokeWidth="1.2"
          />
          <text
            x={300}
            y={selectedY + 3}
            textAnchor="middle"
            fill="var(--ccna-accent)"
            fontSize="10.5"
            fontWeight="700"
          >
            Same-layer (L{selectedLayer.number} ↔ L{selectedLayer.number})
          </text>

          {/* Adjacent-layer vertical interaction arrows */}
          <line
            x1={hostAX - 16}
            y1={topOffset + 12}
            x2={hostAX - 16}
            y2={topOffset + 6 * rowHeight + 18}
            stroke="var(--ccna-warning)"
            strokeWidth="2.5"
            markerEnd="url(#arrow-adj)"
          />
          <line
            x1={hostBX + boxWidth + 16}
            y1={topOffset + 6 * rowHeight + 18}
            x2={hostBX + boxWidth + 16}
            y2={topOffset + 12}
            stroke="var(--ccna-warning)"
            strokeWidth="2.5"
            markerEnd="url(#arrow-adj)"
          />

          {/* Physical wire */}
          <line
            x1={hostAX + boxWidth}
            y1={topOffset + 6 * rowHeight + 15}
            x2={hostBX}
            y2={topOffset + 6 * rowHeight + 15}
            stroke="var(--ccna-text-muted)"
            strokeWidth="2"
          />
          <text
            x={300}
            y={256}
            textAnchor="middle"
            fill="var(--ccna-text-muted)"
            fontSize="10.5"
          >
            Physical Medium (Actual Bit Transmission)
          </text>
        </svg>
      </div>
    </div>
  );
}
