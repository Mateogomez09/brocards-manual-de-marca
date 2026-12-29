import React, { useEffect, useRef } from 'react';
import type { AnatomyLayerId, CardFinish } from '../types/brand';
import { ExperienceEngine } from '../three/ExperienceEngine';

interface StudioCanvasProps {
  targetProgress: number;
  finish: CardFinish;
  engravingLabel: string;
  uid: string;
  isFlipped: boolean;
  highlightLayer: AnatomyLayerId;
  isSealed: boolean;
  featuredMemoryIndex: number;
  onProgressSync: (progress: number) => void;
  onCardClick: () => void;
  engineRef?: React.MutableRefObject<ExperienceEngine | null>;
}

export const StudioCanvas: React.FC<StudioCanvasProps> = ({
  targetProgress,
  finish,
  engravingLabel,
  uid,
  isFlipped,
  highlightLayer,
  isSealed,
  featuredMemoryIndex,
  onProgressSync,
  onCardClick,
  engineRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const localEngineRef = useRef<ExperienceEngine | null>(null);
  const onProgressRef = useRef(onProgressSync);
  const onCardClickRef = useRef(onCardClick);

  onProgressRef.current = onProgressSync;
  onCardClickRef.current = onCardClick;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new ExperienceEngine(canvas, {
      onProgressChange: (p) => onProgressRef.current(p),
      onCardClick: () => onCardClickRef.current(),
    });
    localEngineRef.current = engine;
    if (engineRef) engineRef.current = engine;

    return () => {
      engine.dispose();
      localEngineRef.current = null;
      if (engineRef) engineRef.current = null;
    };
  }, [engineRef]);

  useEffect(() => {
    localEngineRef.current?.setTargetProgress(targetProgress);
  }, [targetProgress]);

  useEffect(() => {
    localEngineRef.current?.setFinishAndLabel(finish, engravingLabel, uid);
  }, [finish, engravingLabel, uid]);

  useEffect(() => {
    localEngineRef.current?.setFlipped(isFlipped);
  }, [isFlipped]);

  useEffect(() => {
    localEngineRef.current?.setHighlightLayer(highlightLayer);
  }, [highlightLayer]);

  useEffect(() => {
    localEngineRef.current?.setSealed(isSealed);
  }, [isSealed]);

  useEffect(() => {
    localEngineRef.current?.setFeaturedMemory(featuredMemoryIndex);
  }, [featuredMemoryIndex]);

  return <canvas ref={canvasRef} className="studio-canvas" />;
};
