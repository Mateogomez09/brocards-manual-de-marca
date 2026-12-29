import React, { useState } from 'react';
import { Check, Copy, Type, Palette } from 'lucide-react';
import { COLOR_SWATCHES } from '../../data/brandManualData';

interface Scene07VisualSystemProps {
  customEngraving: string;
  onChangeEngraving: (val: string) => void;
}

export const Scene07VisualSystem: React.FC<Scene07VisualSystemProps> = ({
  customEngraving,
  onChangeEngraving,
}) => {
  const [tab, setTab] = useState<'color' | 'tipo'>('color');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1400);
    } catch {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1400);
    }
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          marginBottom: '14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="pink-square" />
          <span className="mono-label" style={{ color: '#0A0A0C' }}>
            07 · SISTEMA VISUAL
          </span>
        </div>

        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            onClick={() => setTab('color')}
            className={`tab-sharp ${tab === 'color' ? 'tab-sharp--active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <Palette size={12} />
            <span>Color</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('tipo')}
            className={`tab-sharp ${tab === 'tipo' ? 'tab-sharp--active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <Type size={12} />
            <span>Tipografía</span>
          </button>
        </div>
      </div>

      {tab === 'color' ? (
        <>
          <h2
            style={{
              margin: '0 0 8px',
              fontSize: 'clamp(24px, 2.5vw, 30px)',
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            Regla 75 / 20 / 5.
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'rgba(10,10,12,0.85)', lineHeight: 1.55 }}>
            Blanco limpio para respirar, negro tinta para ordenar y <strong>#FF81F3</strong> como
            firma óptica. Pulsa cualquier fila para copiar el código.
          </p>

          <div
            style={{
              height: '8px',
              display: 'flex',
              border: '1px solid #0A0A0C',
              marginBottom: '14px',
            }}
          >
            <div style={{ width: '75%', background: '#FFFFFF' }} />
            <div style={{ width: '20%', background: '#0A0A0C' }} />
            <div style={{ width: '5%', background: '#FF81F3' }} />
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              borderTop: '1px solid rgba(10,10,12,0.14)',
            }}
          >
            {COLOR_SWATCHES.map((swatch) => {
              const isCopied = copiedId === swatch.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => handleCopy(swatch.id, swatch.hex)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '10px 12px',
                    border: 'none',
                    borderBottom: '1px solid rgba(10,10,12,0.14)',
                    background: '#FFFFFF',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        width: '28px',
                        height: '28px',
                        background: swatch.hex,
                        border: '1px solid rgba(10,10,12,0.2)',
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#0A0A0C' }}>
                        {swatch.name}{' '}
                        <span className="mono-label" style={{ fontSize: '9.5px', color: '#6E6E73' }}>
                          · {swatch.proportion}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#6E6E73' }}>
                        {swatch.hex} · RGB({swatch.rgb})
                      </div>
                    </div>
                  </div>
                  <span
                    className="mono-label"
                    style={{
                      fontSize: '10px',
                      color: isCopied ? '#16A34A' : '#0A0A0C',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {isCopied ? <Check size={12} /> : <Copy size={12} />}
                    {isCopied ? 'COPIADO' : 'HEX'}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <h2
            style={{
              margin: '0 0 8px',
              fontSize: 'clamp(22px, 2.4vw, 28px)',
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            Plus Jakarta Sans + JetBrains Mono.
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'rgba(10,10,12,0.85)', lineHeight: 1.55 }}>
            Titulares arquitectónicos con tracking cerrado (<code>-0.035em</code>) y tipografía
            monoespaciada para grabados láser y códigos NFC.
          </p>

          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid rgba(10,10,12,0.14)',
              padding: '12px 14px',
              marginBottom: '10px',
            }}
          >
            <div className="mono-label" style={{ fontSize: '9.5px', color: '#6E6E73' }}>
              DISPLAY · PLUS JAKARTA SANS
            </div>
            <div style={{ fontSize: '19px', fontWeight: 700, letterSpacing: '-0.03em', marginTop: '4px' }}>
              Las historias que contaremos.
            </div>
          </div>

          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid rgba(10,10,12,0.14)',
              padding: '12px 14px',
              marginBottom: '14px',
            }}
          >
            <div className="mono-label" style={{ fontSize: '9.5px', color: '#6E6E73' }}>
              GRABADO LÁSER · JETBRAINS MONO
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13.5px', marginTop: '4px' }}>
              {customEngraving || "VERANO '27 · FORMENTERA"}
            </div>
          </div>

          <label
            htmlFor="engraving-input"
            className="mono-label"
            style={{ display: 'block', fontSize: '10px', color: '#0A0A0C', marginBottom: '6px' }}
          >
            PERSONALIZA UN RECUERDO EN VIVO SOBRE LA TARJETA 3D
          </label>
          <input
            id="engraving-input"
            type="text"
            maxLength={26}
            value={customEngraving}
            onChange={(e) => onChangeEngraving(e.target.value)}
            placeholder="Ej: IBIZA '27 · GRUPO"
            style={{
              width: '100%',
              padding: '11px 14px',
              border: '1px solid #0A0A0C',
              background: '#FFFFFF',
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              color: '#0A0A0C',
              outline: 'none',
            }}
          />
        </>
      )}
    </div>
  );
};
