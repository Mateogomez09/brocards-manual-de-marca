import React, { useState } from 'react';
import { Grid } from 'lucide-react';
import { BCLogo } from '../BCLogo';

type SurfaceMode = 'blanco' | 'negro' | 'rosa';

export const Scene06Logo: React.FC = () => {
  const [showGrid, setShowGrid] = useState(true);
  const [surface, setSurface] = useState<SurfaceMode>('blanco');
  const [accentDash, setAccentDash] = useState(true);

  const bg =
    surface === 'blanco' ? '#FFFFFF' : surface === 'negro' ? '#0A0A0C' : '#FF81F3';
  const logoColor = surface === 'blanco' ? '#0A0A0C' : '#FFFFFF';
  const effectiveAccent = surface === 'rosa' ? false : accentDash;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <span className="pink-square" />
        <span className="mono-label" style={{ color: '#0A0A0C' }}>
          06 · IDENTIDAD B-C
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
        Un símbolo pensado para escalar.
      </h2>

      <p style={{ margin: '0 0 14px', fontSize: '13.5px', lineHeight: 1.55, color: 'rgba(10, 10, 12, 0.85)' }}>
        <strong>Brocards</strong> es la marca matriz; <strong>Brocards Memories</strong>, su
        producto insignia. El monograma geométrico <strong>B-C</strong> nace para vivir grabado en
        metal, packaging y futuros dispositivos.
      </p>

      <div
        style={{
          background: bg,
          border: '1px solid #0A0A0C',
          padding: '22px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '12px',
          transition: 'background 0.2s ease',
        }}
      >
        <BCLogo
          width={220}
          height={88}
          color={logoColor}
          accentDash={effectiveAccent}
          showGrid={showGrid && surface === 'blanco'}
        />
      </div>

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '18px' }}>
        <button
          type="button"
          onClick={() => setShowGrid((v) => !v)}
          className={`tab-sharp ${showGrid ? 'tab-sharp--active' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
        >
          <Grid size={12} />
          <span>Retícula 1X</span>
        </button>

        {(['blanco', 'negro', 'rosa'] as SurfaceMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setSurface(mode)}
            className={`tab-sharp ${surface === mode ? 'tab-sharp--active' : ''}`}
          >
            {mode === 'blanco' ? 'Blanco' : mode === 'negro' ? 'Negro' : '#FF81F3'}
          </button>
        ))}

        {surface !== 'rosa' && (
          <button
            type="button"
            onClick={() => setAccentDash((v) => !v)}
            className={`tab-sharp ${accentDash ? 'tab-sharp--active' : ''}`}
          >
            Guion #FF81F3
          </button>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderTop: '1px solid rgba(10,10,12,0.22)',
        }}
      >
        <div style={{ padding: '11px 0', borderBottom: '1px solid rgba(10,10,12,0.22)' }}>
          <div className="mono-label" style={{ fontSize: '9.5px', color: 'rgba(10,10,12,0.72)' }}>
            REGLA DE CONSTRUCCIÓN
          </div>
          <div style={{ fontSize: '12.5px', fontWeight: 600, marginTop: '3px' }}>
            Proporción fija sin deformaciones ni sombras; área mínima de respeto 1X.
          </div>
        </div>
        <div style={{ padding: '11px 0', borderBottom: '1px solid rgba(10,10,12,0.22)' }}>
          <div className="mono-label" style={{ fontSize: '9.5px', color: 'rgba(10,10,12,0.72)' }}>
            CONTRASTE SOBRE ROSA
          </div>
          <div style={{ fontSize: '12.5px', fontWeight: 600, marginTop: '3px' }}>
            Sobre soporte metálico #FF81F3, el símbolo y los grabados van siempre en blanco puro.
          </div>
        </div>
      </div>
    </div>
  );
};
