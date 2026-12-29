import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { OCCASION_PRESETS, SCENES } from './data/brandManualData';
import type { AnatomyLayerId, CardFinish, OccasionId } from './types/brand';
import { evaluateSplitState, type DashRectPct } from './utils/splitChoreography';
import { StudioCanvas } from './components/StudioCanvas';
import { TopBar } from './components/TopBar';
import { SpatialTimeline } from './components/SpatialTimeline';
import { Scene01Box } from './components/scenes/Scene01Box';
import { Scene02Essence } from './components/scenes/Scene02Essence';
import { Scene03Object } from './components/scenes/Scene03Object';
import { Scene04Anatomy } from './components/scenes/Scene04Anatomy';
import { Scene05Memories } from './components/scenes/Scene05Memories';
import { Scene06Logo } from './components/scenes/Scene06Logo';
import { Scene07VisualSystem } from './components/scenes/Scene07VisualSystem';
import { Scene08VoiceEcosystem } from './components/scenes/Scene08VoiceEcosystem';

function getActiveSceneIndex(progress: number): number {
  for (let i = 0; i < SCENES.length; i++) {
    const [start, end] = SCENES[i].range;
    if (progress >= start && progress < end) return i;
  }
  return SCENES.length - 1;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const App: React.FC = () => {
  const [targetProgress, setTargetProgress] = useState(SCENES[0].progressAnchor);
  const [visualProgress, setVisualProgress] = useState(SCENES[0].progressAnchor);
  const [finish, setFinish] = useState<CardFinish>('blanco');
  const [occasion, setOccasion] = useState<OccasionId>('verano');
  const [customEngraving, setCustomEngraving] = useState('');
  const [isFlipped, setIsFlipped] = useState(false);
  const [highlightLayer, setHighlightLayer] = useState<AnatomyLayerId>(null);
  const [isSealed, setIsSealed] = useState(false);
  const [dashRect, setDashRect] = useState<DashRectPct | undefined>(undefined);

  const touchStartY = useRef<number | null>(null);

  const activeIndex = useMemo(() => getActiveSceneIndex(visualProgress), [visualProgress]);
  const split = useMemo(() => evaluateSplitState(visualProgress, dashRect), [visualProgress, dashRect]);
  const chromeOpacity = useMemo(() => smoothstep(0.05, 0.11, visualProgress), [visualProgress]);

  const activePreset = useMemo(
    () => OCCASION_PRESETS.find((o) => o.id === occasion) ?? OCCASION_PRESETS[0],
    [occasion]
  );

  const resolvedEngraving = customEngraving.trim() ? customEngraving : activePreset.engraving;

  const jumpToScene = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(SCENES.length - 1, idx));
    setTargetProgress(SCENES[clamped].progressAnchor);
    if (clamped !== 2) setIsFlipped(false);
    if (clamped !== 3) setHighlightLayer(null);
  }, []);

  // Limpiar el resaltado de capas NFC cuando no estamos asentados en Escena 04
  useEffect(() => {
    if (activeIndex !== 3 || split.panelOpacity < 0.85) {
      setHighlightLayer((prev) => (prev !== null ? null : prev));
    }
  }, [activeIndex, split.panelOpacity]);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.split-content-scroll')) {
        const panel = target.closest('.split-content-scroll') as HTMLElement;
        const canScrollPanel = panel.scrollHeight > panel.clientHeight + 2;
        if (canScrollPanel) {
          const atTop = panel.scrollTop <= 0 && e.deltaY < 0;
          const atBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1 && e.deltaY > 0;
          if (!atTop && !atBottom) return;
        }
      }
      e.preventDefault();
      const delta = Math.max(-110, Math.min(110, e.deltaY));
      setTargetProgress((prev) => Math.max(0, Math.min(1, prev + delta * 0.00018)));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        jumpToScene(activeIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        jumpToScene(activeIndex - 1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartY.current === null) return;
      const dy = touchStartY.current - e.touches[0].clientY;
      touchStartY.current = e.touches[0].clientY;
      setTargetProgress((prev) => Math.max(0, Math.min(1, prev + dy * 0.00055)));
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [activeIndex, jumpToScene]);

  const curtainWidth = Math.max(0, split.rightPct - split.leftPct);
  const curtainHeight = Math.max(0, split.bottomPct - split.topPct);
  const showCurtain = curtainWidth > 0.3 && curtainHeight > 0.3;

  return (
    <main className="studio-root">
      {/* 1. Guion/Fondo #FF81F3 que nace entre BRO y CARDS y se expande DETRÁS del 3D (z-index: 1) */}
      {showCurtain && (
        <div
          className="bg-split-curtain"
          style={{
            top: `${split.topPct}%`,
            height: `${curtainHeight}%`,
            bottom: 'auto',
            left: `${split.leftPct}%`,
            width: `${curtainWidth}%`,
            borderLeft:
              split.leftPct > 0.2 && split.borderAlpha > 0.02
                ? `1px solid rgba(10,10,12,${split.borderAlpha})`
                : 'none',
            borderRight:
              split.rightPct < 99.8 && split.borderAlpha > 0.02
                ? `1px solid rgba(10,10,12,${split.borderAlpha})`
                : 'none',
          }}
        />
      )}

      {split.bottomBand > 0.02 && (
        <div
          className="bg-bottom-band"
          style={{
            transform: `translateY(${(1 - split.bottomBand) * 100}%)`,
          }}
        />
      )}

      {/* 2. Portada Monumental BRO-CARDS detrás de la caja 3D (z-index: 2) */}
      <Scene01Box opacity={split.heroBackdropOpacity} onDashMeasure={setDashRect} />

      {/* 3. Escenario 3D transparente por delante del fondo #FF81F3 y del texto (z-index: 4) */}
      <StudioCanvas
        targetProgress={targetProgress}
        finish={finish}
        engravingLabel={resolvedEngraving}
        uid={activePreset.uid}
        isFlipped={isFlipped}
        highlightLayer={highlightLayer}
        isSealed={isSealed}
        featuredMemoryIndex={activePreset.featuredMemoryIndex}
        onProgressSync={setVisualProgress}
        onCardClick={() => setIsFlipped((v) => !v)}
      />

      {/* 4. Cabecera oculta en pantalla 01 y visible al hacer scroll (z-index: 20) */}
      <TopBar
        chromeOpacity={chromeOpacity}
        onGoHome={() => jumpToScene(0)}
      />

      {/* 5. Contenido editorial sobre el lado activo (z-index: 10, fondo transparente) */}
      {showCurtain && (
        <aside
          className="editorial-pane"
          style={{
            left: `${split.leftPct}%`,
            width: `${curtainWidth}%`,
          }}
        >
          <div
            className="split-content-scroll"
            style={{
              opacity: split.panelOpacity,
              pointerEvents: split.panelOpacity > 0.85 ? 'auto' : 'none',
            }}
          >
            {activeIndex === 1 && <Scene02Essence />}
            {activeIndex === 2 && (
              <Scene03Object
                finish={finish}
                isFlipped={isFlipped}
                onSelectFinish={setFinish}
                onToggleFlip={() => setIsFlipped((v) => !v)}
              />
            )}
            {activeIndex === 3 && (
              <Scene04Anatomy
                highlightLayer={highlightLayer}
                onHighlightLayer={setHighlightLayer}
              />
            )}
            {activeIndex === 5 && <Scene06Logo />}
            {activeIndex === 6 && (
              <Scene07VisualSystem
                customEngraving={customEngraving}
                onChangeEngraving={setCustomEngraving}
              />
            )}
            {activeIndex === 7 && <Scene08VoiceEcosystem onRestart={() => jumpToScene(0)} />}
          </div>
        </aside>
      )}

      {/* Banda inferior de Escena 05 (z-index: 12) */}
      <Scene05Memories
        occasion={occasion}
        isSealed={isSealed}
        bottomBand={split.bottomBand}
        opacity={split.panelOpacity}
        onSelectOccasion={(id) => {
          setOccasion(id);
          setCustomEngraving('');
        }}
        onToggleSeal={() => setIsSealed((v) => !v)}
      />

      <SpatialTimeline
        progress={visualProgress}
        activeIndex={activeIndex}
        chromeOpacity={chromeOpacity}
        onJumpToScene={jumpToScene}
      />
    </main>
  );
};

export default App;
