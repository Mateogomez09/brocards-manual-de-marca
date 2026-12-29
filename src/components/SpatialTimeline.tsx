import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SCENES } from '../data/brandManualData';

interface SpatialTimelineProps {
  progress: number;
  activeIndex: number;
  chromeOpacity: number;
  onJumpToScene: (index: number) => void;
}

export const SpatialTimeline: React.FC<SpatialTimelineProps> = ({
  progress,
  activeIndex,
  chromeOpacity,
  onJumpToScene,
}) => {
  if (chromeOpacity <= 0.02) return null;

  return (
    <footer
      className="interactive"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: '42px',
        zIndex: 20,
        background: '#FFFFFF',
        borderTop: '1px solid #0A0A0C',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        opacity: chromeOpacity,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-1px',
          left: 0,
          height: '2px',
          width: `${Math.max(2, Math.min(100, progress * 100))}%`,
          background: '#FF81F3',
          transition: 'width 0.1s linear',
        }}
      />

      <button
        type="button"
        aria-label="Escena anterior"
        onClick={() => onJumpToScene(Math.max(0, activeIndex - 1))}
        disabled={activeIndex === 0}
        style={{
          width: '42px',
          height: '41px',
          border: 'none',
          borderRight: '1px solid rgba(10,10,12,0.1)',
          background: 'transparent',
          color: activeIndex === 0 ? 'rgba(10,10,12,0.2)' : '#0A0A0C',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: activeIndex === 0 ? 'default' : 'pointer',
          flexShrink: 0,
        }}
      >
        <ChevronLeft size={15} />
      </button>

      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          height: '100%',
          flex: 1,
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        {SCENES.map((scene) => {
          const isActive = scene.index === activeIndex;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => onJumpToScene(scene.index)}
              style={{
                flex: '1 0 auto',
                border: 'none',
                borderRight: '1px solid rgba(10,10,12,0.06)',
                padding: '0 14px',
                fontSize: '10.5px',
                fontWeight: isActive ? 600 : 500,
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                background: isActive ? '#0A0A0C' : 'transparent',
                color: isActive ? '#FFFFFF' : '#6E6E73',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
              }}
            >
              <span style={{ color: isActive ? '#FF81F3' : 'inherit' }}>{scene.code}</span>
              <span>{scene.shortTitle}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        aria-label="Siguiente escena"
        onClick={() => onJumpToScene(Math.min(SCENES.length - 1, activeIndex + 1))}
        disabled={activeIndex === SCENES.length - 1}
        style={{
          width: '42px',
          height: '41px',
          border: 'none',
          borderLeft: '1px solid rgba(10,10,12,0.1)',
          background: 'transparent',
          color: activeIndex === SCENES.length - 1 ? 'rgba(10,10,12,0.2)' : '#0A0A0C',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: activeIndex === SCENES.length - 1 ? 'default' : 'pointer',
          flexShrink: 0,
        }}
      >
        <ChevronRight size={15} />
      </button>
    </footer>
  );
};
