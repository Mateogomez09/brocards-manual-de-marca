import React from 'react';
import type { AnatomyLayerId } from '../../types/brand';

interface Scene04AnatomyProps {
  highlightLayer: AnatomyLayerId;
  onHighlightLayer: (layer: AnatomyLayerId) => void;
}

const FLOW_STEPS: {
  layer: AnatomyLayerId;
  code: string;
  title: string;
  text: string;
}[] = [
  {
    layer: 'front',
    code: '01',
    title: 'Elige la ocasión',
    text: 'Una tarjeta individual o un pack vinculado para todo el grupo.',
  },
  {
    layer: 'coil',
    code: '02',
    title: 'Subid fotos sin orden',
    text: 'Cada persona añade sus fotos y clips sueltos desde la app.',
  },
  {
    layer: 'core',
    code: '03',
    title: 'Sella el álbum',
    text: 'Al cerrar la experiencia, el recuerdo queda grabado en la tarjeta.',
  },
  {
    layer: 'back',
    code: '04',
    title: 'Acerca y revive',
    text: 'Toca cualquier móvil por NFC y vuelve a ese momento al instante.',
  },
];

export const Scene04Anatomy: React.FC<Scene04AnatomyProps> = ({
  highlightLayer,
  onHighlightLayer,
}) => {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <span className="pink-square" />
        <span className="mono-label" style={{ color: '#0A0A0C' }}>
          04 · FUNCIONAMIENTO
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
        De fotos que se pierden, a algo que puedes sostener.
      </h2>

      <p
        style={{
          margin: '0 0 18px',
          fontSize: '13.5px',
          lineHeight: 1.55,
          color: 'rgba(10, 10, 12, 0.85)',
        }}
      >
        Cuatro capas de ingeniería sin batería. Cuatro pasos sin fricción.
      </p>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderTop: '1px solid rgba(10,10,12,0.18)',
        }}
      >
        {FLOW_STEPS.map((step) => {
          const active = highlightLayer === step.layer;
          return (
            <div
              key={step.code}
              onMouseEnter={() => onHighlightLayer(step.layer)}
              onMouseLeave={() => onHighlightLayer(null)}
              style={{
                padding: '13px 14px',
                borderBottom: '1px solid rgba(10,10,12,0.18)',
                borderLeft: active ? '3px solid #FF81F3' : '3px solid transparent',
                background: active ? '#0A0A0C' : '#FFFFFF',
                color: active ? '#FFFFFF' : '#0A0A0C',
                cursor: 'default',
                transition: 'all 0.16s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  className="mono-label"
                  style={{ fontSize: '10px', color: active ? '#FF81F3' : '#6E6E73' }}
                >
                  {step.code}
                </span>
                <span style={{ fontSize: '14px', fontWeight: 700 }}>{step.title}</span>
              </div>
              <div
                style={{
                  fontSize: '12px',
                  marginTop: '4px',
                  lineHeight: 1.45,
                  color: active ? 'rgba(255,255,255,0.76)' : '#424247',
                }}
              >
                {step.text}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
