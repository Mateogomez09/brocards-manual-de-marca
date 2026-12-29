import React from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import { SCENES } from '../data/brandManualData';
import { BCLogo } from './BCLogo';

interface IndexDrawerProps {
  isOpen: boolean;
  activeIndex: number;
  onClose: () => void;
  onSelectScene: (index: number) => void;
}

export const IndexDrawer: React.FC<IndexDrawerProps> = ({
  isOpen,
  activeIndex,
  onClose,
  onSelectScene,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="interactive"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 40,
        background: 'rgba(255, 255, 255, 0.88)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(860px, 94vw)',
          border: '1px solid #0A0A0C',
          padding: '28px 32px',
          background: '#FFFFFF',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '18px',
            borderBottom: '1px solid rgba(10,10,12,0.14)',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <BCLogo width={56} height={22} color="#0A0A0C" accentDash />
            <div>
              <div className="mono-label" style={{ color: '#6E6E73' }}>
                BROCARDS · BROCARDS MEMORIES
              </div>
              <div style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.02em' }}>
                Índice del Manual de Marca
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar índice"
            className="btn-sharp"
            style={{ padding: '8px 10px' }}
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1px',
            background: 'rgba(10,10,12,0.14)',
            border: '1px solid rgba(10,10,12,0.14)',
          }}
        >
          {SCENES.map((scene) => {
            const active = scene.index === activeIndex;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  onSelectScene(scene.index);
                  onClose();
                }}
                style={{
                  textAlign: 'left',
                  padding: '16px 18px',
                  border: 'none',
                  background: active ? '#0A0A0C' : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#0A0A0C',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                  }}
                >
                  <span
                    className="mono-label"
                    style={{ color: active ? '#FF81F3' : '#6E6E73' }}
                  >
                    {scene.code} · {scene.shortTitle}
                  </span>
                  <ArrowUpRight size={14} opacity={0.6} />
                </div>
                <div style={{ fontSize: '15px', fontWeight: 600, letterSpacing: '-0.015em' }}>
                  {scene.title}
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    lineHeight: 1.4,
                    color: active ? 'rgba(255,255,255,0.72)' : '#6E6E73',
                  }}
                >
                  {scene.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
