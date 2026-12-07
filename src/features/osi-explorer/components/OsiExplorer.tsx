import { useState } from 'react';
import {
  OSI_LAYERS,
  TCPIP_LAYERS,
  type OsiLayerInfo,
  type TcpIpLayerInfo,
} from '../data/osiLayersData';
import { InteractionDiagram } from './InteractionDiagram';
import './OsiExplorer.css';

export function OsiExplorer() {
  const [selectedLayerNumber, setSelectedLayerNumber] = useState<OsiLayerInfo['number']>(4);

  const selectedLayer =
    OSI_LAYERS.find((layer) => layer.number === selectedLayerNumber) ?? OSI_LAYERS[0];

  const handleSelectTcpIp = (tcpIpLayer: TcpIpLayerInfo) => {
    const firstMapped = tcpIpLayer.mappedOsiLayers[0] as OsiLayerInfo['number'] | undefined;
    if (firstMapped) {
      setSelectedLayerNumber(firstMapped);
    }
  };

  return (
    <section className="ccna-osi-explorer" aria-label="مستكشف نموذجي OSI و TCP/IP">
      <div className="ccna-osi-grid">
        {/* Side-by-side OSI & TCP/IP stacks */}
        <div className="ccna-osi-models" role="group" aria-label="مقارنة طبقات OSI و TCP/IP">
          <div className="ccna-model-column">
            <h3 className="ccna-model-heading">
              نموذج <bdi dir="ltr">OSI</bdi> (7 طبقات)
            </h3>
            <div className="ccna-osi-stack" role="tablist" aria-label="طبقات OSI السبع">
              {OSI_LAYERS.map((layer) => {
                const isSelected = layer.number === selectedLayer.number;
                return (
                  <button
                    key={layer.number}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`ccna-layer-btn ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => setSelectedLayerNumber(layer.number)}
                  >
                    <span
                      className="ccna-layer-num"
                      style={{ backgroundColor: layer.pduColorVar }}
                    >
                      <bdi dir="ltr">L{layer.number}</bdi>
                    </span>
                    <span className="ccna-layer-names">
                      <strong>
                        <bdi dir="ltr">{layer.nameEn}</bdi>
                      </strong>
                      <span className="ccna-layer-ar">{layer.nameAr}</span>
                    </span>
                    <span className="ccna-layer-pdu-tag">
                      <bdi dir="ltr">{layer.pdu.split(' ')[0]}</bdi>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ccna-model-column">
            <h3 className="ccna-model-heading">
              نموذج <bdi dir="ltr">TCP/IP</bdi> (<bdi dir="ltr">RFC 1122</bdi>)
            </h3>
            <div className="ccna-tcpip-stack">
              {TCPIP_LAYERS.map((tcpLayer) => {
                const isMapped = tcpLayer.id === selectedLayer.tcpIpLayerId;
                const spanCount = tcpLayer.mappedOsiLayers.length;

                return (
                  <button
                    key={tcpLayer.id}
                    type="button"
                    className={`ccna-tcpip-btn ${isMapped ? 'is-mapped' : ''}`}
                    style={{ flexGrow: spanCount }}
                    onClick={() => handleSelectTcpIp(tcpLayer)}
                    aria-pressed={isMapped}
                  >
                    <strong>
                      <bdi dir="ltr">{tcpLayer.nameEn}</bdi>
                    </strong>
                    <span className="ccna-layer-ar">{tcpLayer.nameAr}</span>
                    <span className="ccna-tcpip-map-badge">
                      <bdi dir="ltr">
                        OSI L{tcpLayer.mappedOsiLayers.join(', L')}
                      </bdi>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected layer details */}
        <div className="ccna-osi-details" role="tabpanel" aria-live="polite">
          <header className="ccna-details-header">
            <span
              className="ccna-details-badge"
              style={{ borderColor: selectedLayer.pduColorVar }}
            >
              الطبقة <bdi dir="ltr">{selectedLayer.number}</bdi>
            </span>
            <div>
              <h3 className="ccna-details-title">
                <bdi dir="ltr">{selectedLayer.nameEn}</bdi> — {selectedLayer.nameAr}
              </h3>
              <p className="ccna-details-clause">
                <bdi dir="ltr">{selectedLayer.x200Clause}</bdi>
              </p>
            </div>
          </header>

          <dl className="ccna-details-list">
            <div className="ccna-detail-row">
              <dt>الوظيفة (<bdi dir="ltr">Function</bdi>)</dt>
              <dd>{selectedLayer.functionAr}</dd>
            </div>
            <div className="ccna-detail-row">
              <dt>وحدة البيانات (<bdi dir="ltr">PDU</bdi>)</dt>
              <dd>
                <span
                  className="ccna-pdu-pill"
                  style={{ borderColor: selectedLayer.pduColorVar }}
                >
                  <bdi dir="ltr">{selectedLayer.pdu}</bdi>
                </span>
              </dd>
            </div>
            <div className="ccna-detail-row">
              <dt>البروتوكولات (<bdi dir="ltr">Protocols</bdi>)</dt>
              <dd className="ccna-protocol-chips">
                {selectedLayer.protocols.map((protocol) => (
                  <span key={protocol} className="ccna-chip">
                    <bdi dir="ltr">{protocol}</bdi>
                  </span>
                ))}
              </dd>
            </div>
            <div className="ccna-detail-row">
              <dt>الأجهزة (<bdi dir="ltr">Devices</bdi>)</dt>
              <dd>{selectedLayer.devicesAr}</dd>
            </div>
            <div className="ccna-detail-row">
              <dt>العنونة (<bdi dir="ltr">Addressing</bdi>)</dt>
              <dd>{selectedLayer.addressingAr}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Same-layer vs Adjacent-layer visual */}
      <InteractionDiagram selectedLayer={selectedLayer} />

      <p className="ccna-osi-note">
        <strong>ملاحظة منهجية:</strong> لا يلتزم <bdi dir="ltr">TCP/IP</bdi> بتقسيم{' '}
        <bdi dir="ltr">OSI</bdi> حرفياً؛ إذ يدمج معيار <bdi dir="ltr">RFC 1122</bdi> الطبقات
        الثلاث العليا (<bdi dir="ltr">Application / Presentation / Session</bdi>) في طبقة{' '}
        <bdi dir="ltr">Application</bdi> واحدة، كما يدمج طبقتي{' '}
        <bdi dir="ltr">Data Link</bdi> و<bdi dir="ltr">Physical</bdi> في طبقة{' '}
        <bdi dir="ltr">Link</bdi> (بينما تفصلها بعض مناهج <bdi dir="ltr">Cisco</bdi> التعليمية
        في نموذج <bdi dir="ltr">TCP/IP</bdi> ذي 5 طبقات).
      </p>
    </section>
  );
}
