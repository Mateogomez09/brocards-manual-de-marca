export type CardFinish = 'blanco' | 'negro' | 'rosa';

export type OccasionId = 'verano' | 'concierto' | 'viaje' | 'regalo';

export type AnatomyLayerId = 'front' | 'coil' | 'core' | 'back' | null;

export interface SceneMeta {
  index: number;
  id: string;
  code: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  progressAnchor: number;
  range: [number, number];
}

export interface OccasionPreset {
  id: OccasionId;
  label: string;
  engraving: string;
  uid: string;
  description: string;
  featuredMemoryIndex: number;
}

export interface ColorSwatchSpec {
  id: string;
  name: string;
  role: string;
  proportion: string;
  hex: string;
  rgb: string;
  cmyk: string;
  textDark: boolean;
}

export interface MemoryPhotoSpec {
  id: string;
  url: string;
  author: string;
  timestamp: string;
  caption: string;
  occasion: OccasionId;
}
