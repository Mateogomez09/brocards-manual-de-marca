import React from 'react';
import { BCLogo } from './BCLogo';

interface TopBarProps {
  chromeOpacity: number;
  onGoHome: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ chromeOpacity, onGoHome }) => {
  if (chromeOpacity <= 0.02) return null;

  return (
    <header
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '18px clamp(20px, 3.5vw, 48px)',
        pointerEvents: 'none',
        opacity: chromeOpacity,
      }}
    >
      <button
        type="button"
        onClick={onGoHome}
        className="interactive"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          background: 'transparent',
          border: 'none',
          padding: '4px 0',
          cursor: 'pointer',
        }}
      >
        <BCLogo width={44} height={18} color="#0A0A0C" />
        <span style={{ width: '1px', height: '14px', background: 'rgba(10,10,12,0.28)' }} />
        <span className="mono-label" style={{ color: '#0A0A0C', fontSize: '10px' }}>
          BROCARDS / MEMORIES
        </span>
      </button>
    </header>
  );
};
