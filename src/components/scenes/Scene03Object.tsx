import React from 'react';
import { RotateCw } from 'lucide-react';
import type { CardFinish } from '../../types/brand';
import { FINISH_SPECS } from '../../data/brandManualData';

interface Scene03ObjectProps {
  finish: CardFinish;
  isFlipped: boolean;
  onSelectFinish: (finish: CardFinish) => void;
  onToggleFlip: () => void;
}

export const Scene03Object: React.FC<Scene03ObjectProps> = ({
  finish,
  isFlipped,
  onSelectFinish,
  onToggleFlip,
}) => {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <span className="pink-square" />
        <span className="mono-label" style={{ color: '#0A0A0C' }}>
          03 · HARDWARE
        </span>
      </div>

      <h2
        style={{
          margin: '0 0 12px',
          fontSize: 'clamp(26px, 2.7vw, 34px)',
          fontWeight: 700,
          lineHeight: 1.06,
          letterSpacing: '-0.035em',
        }}
      >
        Diseñada para conservarse toda la vida.
      </h2>

      <p
        style={{
          margin: '0 0 18px',
          fontSize: '13.5px',
          lineHeight: 1.6,
          color: 'rgba(10, 10, 12, 0.85)',
        }}
      >
        Metal anodizado frío al tacto, grabado a láser y pensado para llevar en la cartera,
        coleccionar o entregar como regalo.
      </p>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderTop: '1px solid rgba(10,10,12,0.18)',
          marginBottom: '20px',
        }}
      >
        {(['blanco', 'negro', 'rosa'] as CardFinish[]).map((key) => {
          const spec = FINISH_SPECS[key];
          const active = finish === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectFinish(key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                textAlign: 'left',
                padding: '12px 14px',
                border: 'none',
                borderBottom: '1px solid rgba(10,10,12,0.18)',
                borderLeft: active ? '3px solid #FF81F3' : '3px solid transparent',
                background: active ? '#0A0A0C' : '#FFFFFF',
                color: active ? '#FFFFFF' : '#0A0A0C',
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  width: '28px',
                  height: '28px',
                  background: spec.surfaceHex,
                  border: '1px solid rgba(10,10,12,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: '9.5px',
                  fontWeight: 700,
                  color: spec.inkHex,
                }}
              >
                B-C
              </span>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700 }}>{spec.label}</div>
                <div
                  style={{
                    fontSize: '11.5px',
                    color: active ? 'rgba(255,255,255,0.72)' : '#6E6E73',
                  }}
                >
                  {spec.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <button type="button" onClick={onToggleFlip} className="btn-sharp btn-sharp--dark">
        <RotateCw size={14} />
        <span>{isFlipped ? 'Ver anverso' : 'Voltear al reverso'}</span>
      </button>
    </div>
  );
};
