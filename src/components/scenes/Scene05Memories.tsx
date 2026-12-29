import React from 'react';
import { Lock, Smartphone } from 'lucide-react';
import { OCCASION_PRESETS } from '../../data/brandManualData';
import type { OccasionId } from '../../types/brand';

interface Scene05MemoriesProps {
  occasion: OccasionId;
  isSealed: boolean;
  bottomBand: number;
  opacity: number;
  onSelectOccasion: (id: OccasionId) => void;
  onToggleSeal: () => void;
}

export const Scene05Memories: React.FC<Scene05MemoriesProps> = ({
  occasion,
  isSealed,
  bottomBand,
  opacity,
  onSelectOccasion,
  onToggleSeal,
}) => {
  if (bottomBand <= 0.02) return null;

  const activePreset = OCCASION_PRESETS.find((o) => o.id === occasion) ?? OCCASION_PRESETS[0];

  return (
    <div
      className="bottom-editorial-pane"
      style={{
        transform: `translateY(${(1 - bottomBand) * 100}%)`,
        opacity,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          maxWidth: '1320px',
          margin: '0 auto',
        }}
      >
        <div style={{ flex: '1 1 320px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="pink-square" />
            <span className="mono-label" style={{ color: '#0A0A0C' }}>
              05 · RECUERDOS · {isSealed ? 'ÁLBUM SELLADO' : 'LECTURA ABIERTA'}
            </span>
          </div>
          <div style={{ fontSize: '15px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            {activePreset.engraving}
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(10,10,12,0.85)', marginTop: '2px' }}>
            {activePreset.description}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {OCCASION_PRESETS.map((preset) => {
            const active = preset.id === occasion;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectOccasion(preset.id)}
                className={`tab-sharp ${active ? 'tab-sharp--active' : ''}`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleSeal}
          className={`btn-sharp ${isSealed ? 'btn-sharp--pink' : 'btn-sharp--dark'}`}
        >
          {isSealed ? <Smartphone size={14} /> : <Lock size={14} />}
          <span>
            {isSealed ? 'Acerca el móvil · Abrir NFC' : 'Sellar recuerdos'}
          </span>
        </button>
      </div>
    </div>
  );
};
