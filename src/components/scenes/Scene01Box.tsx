import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { DashRectPct } from '../../utils/splitChoreography';

interface Scene01BoxProps {
  opacity: number;
  onDashMeasure: (rect: DashRectPct) => void;
}

export const Scene01Box: React.FC<Scene01BoxProps> = ({ opacity, onDashMeasure }) => {
  const dashSlotRef = useRef<HTMLSpanElement | null>(null);
  const onDashMeasureRef = useRef(onDashMeasure);
  onDashMeasureRef.current = onDashMeasure;

  const measure = useCallback(() => {
    const el = dashSlotRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    if (rect.width <= 0 || rect.height <= 0) return;

    onDashMeasureRef.current({
      leftPct: (rect.left / vw) * 100,
      rightPct: (rect.right / vw) * 100,
      topPct: (rect.top / vh) * 100,
      bottomPct: (rect.bottom / vh) * 100,
    });
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const el = dashSlotRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    window.addEventListener('resize', measure);

    let active = true;
    document.fonts?.ready.then(() => {
      if (active) measure();
    });

    return () => {
      active = false;
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  return (
    <div
      className="hero-backdrop"
      style={{
        opacity,
        visibility: opacity <= 0.005 ? 'hidden' : 'visible',
      }}
    >
      <h1 className="hero-monolith">
        <span>BRO</span>
        <span ref={dashSlotRef} className="hero-dash-slot" aria-hidden="true" />
        <span>CARDS</span>
      </h1>
    </div>
  );
};
