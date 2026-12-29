import React from 'react';

const VALUE_PILLARS = [
  {
    label: 'ÁLBUM COMPARTIDO',
    value: 'Una tarjeta por persona o varias conectadas al mismo recuerdo.',
  },
  {
    label: 'CERO CAOS',
    value: 'Cada uno sube sus fotos sueltas en la app y el álbum se sella.',
  },
  {
    label: 'PARA SIEMPRE',
    value: 'Sin baterías ni caducidad · Se abre al instante en cualquier móvil.',
  },
];

export const Scene02Essence: React.FC = () => {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <span className="pink-square" />
        <span className="mono-label" style={{ color: '#0A0A0C' }}>
          02 · EL PRODUCTO
        </span>
      </div>

      <h2
        style={{
          margin: '0 0 14px',
          fontSize: 'clamp(26px, 2.7vw, 34px)',
          fontWeight: 700,
          lineHeight: 1.06,
          letterSpacing: '-0.035em',
        }}
      >
        Tus recuerdos, convertidos en un objeto real.
      </h2>

      <blockquote
        style={{
          margin: '0 0 16px',
          padding: '10px 14px',
          borderLeft: '3px solid #0A0A0C',
          background: 'rgba(255, 255, 255, 0.5)',
          fontSize: '16px',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: '#0A0A0C',
        }}
      >
        «Los recuerdos son infinitos.»
      </blockquote>

      <p
        style={{
          margin: '0 0 20px',
          fontSize: '13.5px',
          lineHeight: 1.62,
          color: 'rgba(10, 10, 12, 0.85)',
        }}
      >
        Hacemos miles de fotos que acaban perdidas entre carretes y chats.{' '}
        <strong>Brocards Memories</strong> es una tarjeta metálica NFC del tamaño de una tarjeta de
        crédito donde un grupo de amigos o una familia reúne las fotos y vídeos de un verano, un
        viaje, un concierto o un regalo especial, sellándolos para abrirlos siempre con solo acercar
        cualquier móvil.
      </p>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderTop: '1px solid rgba(10,10,12,0.22)',
        }}
      >
        {VALUE_PILLARS.map((item) => (
          <div
            key={item.label}
            style={{
              padding: '11px 0',
              borderBottom: '1px solid rgba(10,10,12,0.22)',
              display: 'flex',
              flexDirection: 'column',
              gap: '3px',
            }}
          >
            <span className="mono-label" style={{ fontSize: '9.5px', color: 'rgba(10,10,12,0.72)' }}>
              {item.label}
            </span>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#0A0A0C' }}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
