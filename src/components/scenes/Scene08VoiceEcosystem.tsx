import React from 'react';
import { RotateCcw } from 'lucide-react';

interface Scene08VoiceEcosystemProps {
  onRestart: () => void;
}

const ROADMAP = [
  {
    code: '01 · HOY · BROCARDS MEMORIES',
    text: 'Tarjetas individuales y packs de grupo para viajes, veranos y regalos.',
  },
  {
    code: '02 · ESCALA · CONCIERTOS & ARTISTAS',
    text: 'Ediciones oficiales en eventos en vivo que convierten cada noche en pieza coleccionable.',
  },
  {
    code: '03 · FUTURO · ECOSISTEMA BROCARDS',
    text: 'Hardware propio para apoyar y exhibir tu tarjeta —marcos, soportes y nuevas piezas físicas— para que tus recuerdos formen parte de tu espacio.',
  },
];

export const Scene08VoiceEcosystem: React.FC<Scene08VoiceEcosystemProps> = ({ onRestart }) => {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <span className="pink-square" />
        <span className="mono-label" style={{ color: '#0A0A0C' }}>
          08 · TONO &amp; VISIÓN
        </span>
      </div>

      <h2
        style={{
          margin: '0 0 10px',
          fontSize: 'clamp(24px, 2.5vw, 31px)',
          fontWeight: 700,
          lineHeight: 1.08,
          letterSpacing: '-0.03em',
        }}
      >
        El inicio de un ecosistema físico de recuerdos.
      </h2>

      <p
        style={{
          margin: '0 0 18px',
          fontSize: '13.5px',
          lineHeight: 1.55,
          color: 'rgba(10, 10, 12, 0.85)',
        }}
      >
        Cercana, elegante y directa: tecnología invisible al servicio de la emoción.
      </p>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderTop: '1px solid rgba(10,10,12,0.18)',
          marginBottom: '20px',
        }}
      >
        {ROADMAP.map((item, idx) => (
          <div
            key={item.code}
            style={{
              padding: '13px 14px',
              borderBottom: '1px solid rgba(10,10,12,0.18)',
              borderLeft: idx === 2 ? '3px solid #FF81F3' : '3px solid #0A0A0C',
              background: idx === 2 ? '#0A0A0C' : '#FFFFFF',
              color: idx === 2 ? '#FFFFFF' : '#0A0A0C',
            }}
          >
            <div
              className="mono-label"
              style={{
                fontSize: '9.5px',
                color: idx === 2 ? '#FF81F3' : '#6E6E73',
                marginBottom: '4px',
              }}
            >
              {item.code}
            </div>
            <div
              style={{
                fontSize: '12.5px',
                lineHeight: 1.48,
                color: idx === 2 ? 'rgba(255,255,255,0.88)' : '#0A0A0C',
              }}
            >
              {item.text}
            </div>
          </div>
        ))}
      </div>

      <button type="button" onClick={onRestart} className="btn-sharp btn-sharp--dark">
        <RotateCcw size={14} />
        <span>Volver al inicio</span>
      </button>
    </div>
  );
};
