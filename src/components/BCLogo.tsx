import React from 'react';

interface BCLogoProps {
  color?: string;
  dashColor?: string;
  accentDash?: boolean;
  showGrid?: boolean;
  className?: string;
  width?: number;
  height?: number;
}

export const BCLogo: React.FC<BCLogoProps> = ({
  color = '#0A0A0C',
  dashColor,
  accentDash = false,
  showGrid = false,
  className = '',
  width,
  height,
}) => {
  const resolvedDash = dashColor ?? (accentDash ? '#FF81F3' : color);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 96"
      width={width}
      height={height}
      fill="none"
      className={className}
      role="img"
      aria-label="Logotipo B-C de Brocards"
    >
      {showGrid && (
        <g opacity="0.9">
          {/* Retícula modular 8px */}
          {Array.from({ length: 31 }).map((_, idx) => (
            <line
              key={`v-${idx}`}
              x1={idx * 8}
              y1={0}
              x2={idx * 8}
              y2={96}
              stroke="#0A0A0C"
              strokeOpacity="0.06"
              strokeWidth="0.6"
            />
          ))}
          {Array.from({ length: 13 }).map((_, idx) => (
            <line
              key={`h-${idx}`}
              x1={0}
              y1={idx * 8}
              x2={240}
              y2={idx * 8}
              stroke="#0A0A0C"
              strokeOpacity="0.06"
              strokeWidth="0.6"
            />
          ))}
          {/* Líneas guía principales */}
          <line x1="0" y1="16" x2="240" y2="16" stroke="#0A0A0C" strokeOpacity="0.22" strokeWidth="0.75" />
          <line x1="0" y1="48" x2="240" y2="48" stroke="#FF81F3" strokeOpacity="0.55" strokeWidth="0.75" />
          <line x1="0" y1="80" x2="240" y2="80" stroke="#0A0A0C" strokeOpacity="0.22" strokeWidth="0.75" />
          {/* Área de respeto 1X */}
          <rect
            x="10"
            y="8"
            width="220"
            height="80"
            rx="4"
            stroke="#FF81F3"
            strokeOpacity="0.55"
            strokeDasharray="3 3"
            strokeWidth="0.9"
          />
          {/* Círculos constructivos */}
          <circle
            cx="63"
            cy="31.5"
            r="15.5"
            stroke="#FF81F3"
            strokeOpacity="0.7"
            strokeDasharray="2.5 2.5"
            strokeWidth="0.85"
          />
          <circle
            cx="65"
            cy="63.5"
            r="16.5"
            stroke="#FF81F3"
            strokeOpacity="0.7"
            strokeDasharray="2.5 2.5"
            strokeWidth="0.85"
          />
          <circle
            cx="192"
            cy="48"
            r="32"
            stroke="#FF81F3"
            strokeOpacity="0.7"
            strokeDasharray="2.5 2.5"
            strokeWidth="0.85"
          />
          <text
            x="14"
            y="14"
            fill="#6E6E73"
            fontSize="6.5"
            fontFamily="JetBrains Mono, monospace"
          >
            1X ÁREA DE RESPETO
          </text>
        </g>
      )}

      {/* Letra B geométrica modular */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18 16H62.5C72.4411 16 79 22.268 79 31.5C79 38.6 74.9 43.8 68.5 46.2C76.2 48.2 82 54.4 82 63.5C82 73.7173 74.7173 80 64.5 80H18V16ZM31 28V41.5H59.5C63.6421 41.5 66 39.1421 66 34.75C66 30.3579 63.6421 28 59.5 28H31ZM31 53.5V68H61.5C66.1944 68 69 65.1944 69 60.75C69 56.3056 66.1944 53.5 61.5 53.5H31Z"
        fill={color}
      />

      {/* Guion puente NFC */}
      <rect x="101" y="42" width="38" height="12" rx="2" fill={resolvedDash} />

      {/* Letra C geométrica modular */}
      <path
        d="M222 33.8C217.5 22.5 207.2 16 193.5 16C173.3 16 158 30.2 158 48C158 65.8 173.3 80 193.5 80C207.4 80 217.8 73.3 222 61.8H207.2C204.2 66.1 199.5 68 193.5 68C180.5 68 171.2 59.5 171.2 48C171.2 36.5 180.5 28 193.5 28C199.5 28 204.2 29.9 207.2 33.8H222Z"
        fill={color}
      />
    </svg>
  );
};
