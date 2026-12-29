import type {
  CardFinish,
  ColorSwatchSpec,
  MemoryPhotoSpec,
  OccasionPreset,
  SceneMeta,
} from '../types/brand';

export const SCENES: SceneMeta[] = [
  {
    index: 0,
    id: 'caja',
    code: '01',
    shortTitle: 'Portada',
    title: 'Brocards Memories',
    subtitle: 'El objeto físico que guarda lo intangible.',
    progressAnchor: 0.0,
    range: [0.0, 0.11],
  },
  {
    index: 1,
    id: 'esencia',
    code: '02',
    shortTitle: 'Estuche',
    title: 'Interior & Esencia',
    subtitle: 'Rescatar lo que vivimos del ruido digital.',
    progressAnchor: 0.18,
    range: [0.11, 0.27],
  },
  {
    index: 2,
    id: 'producto',
    code: '03',
    shortTitle: 'Tarjeta',
    title: 'Hardware en Metal',
    subtitle: 'Tres ediciones oficiales con peso y precisión CNC.',
    progressAnchor: 0.33,
    range: [0.27, 0.41],
  },
  {
    index: 3,
    id: 'nfc',
    code: '04',
    shortTitle: 'Anatomía NFC',
    title: 'Arquitectura Interior',
    subtitle: 'Cuatro capas selladas. Cero baterías.',
    progressAnchor: 0.47,
    range: [0.41, 0.53],
  },
  {
    index: 4,
    id: 'recuerdos',
    code: '05',
    shortTitle: 'Recuerdos',
    title: 'Álbum Sellado',
    subtitle: 'Reúne fotos sueltas, sella la tarjeta y ábrela con un toque.',
    progressAnchor: 0.6,
    range: [0.53, 0.66],
  },
  {
    index: 5,
    id: 'logo',
    code: '06',
    shortTitle: 'Logo B-C',
    title: 'Construcción del Símbolo',
    subtitle: 'Geometría modular y reglas de reproducción.',
    progressAnchor: 0.72,
    range: [0.66, 0.79],
  },
  {
    index: 6,
    id: 'sistema',
    code: '07',
    shortTitle: 'Sistema',
    title: 'Color & Tipografía',
    subtitle: 'Blanco galería, negro tinta y #FF81F3 quirúrgico.',
    progressAnchor: 0.85,
    range: [0.79, 0.92],
  },
  {
    index: 7,
    id: 'ecosistema',
    code: '08',
    shortTitle: 'Futuro',
    title: 'Voz & Ecosistema',
    subtitle: 'Cercanía elegante hoy. Proyección física mañana.',
    progressAnchor: 0.94,
    range: [0.92, 1.0],
  },
];

export const TAGLINES: { id: string; text: string; note: string }[] = [
  {
    id: 'historias',
    text: 'Las historias que contaremos cuando seamos viejos.',
    note: 'Emocional · Generacional · Ideal para lanzamientos de grupo y verano',
  },
  {
    id: 'infinitos',
    text: 'Los recuerdos son infinitos.',
    note: 'Atemporal · Breve · Ideal para grabado en packaging y regalos',
  },
  {
    id: 'sellado',
    text: 'Lo que viviste, sellado en metal.',
    note: 'Directo · Producto-céntrico · Enfatiza el valor físico del hardware',
  },
  {
    id: 'toque',
    text: 'Un toque. Todos los recuerdos.',
    note: 'Funcional · Minimalista · Perfecto para campañas digitales y NFC',
  },
];

export const FINISH_SPECS: Record<
  CardFinish,
  {
    label: string;
    subtitle: string;
    surfaceHex: string;
    inkHex: string;
    accentHex: string;
  }
> = {
  blanco: {
    label: 'Blanco',
    subtitle: 'Metal blanco · Grabado negro y detalle rosa',
    surfaceHex: '#F7F7FA',
    inkHex: '#0A0A0C',
    accentHex: '#FF81F3',
  },
  negro: {
    label: 'Negro',
    subtitle: 'Metal negro · Grabado blanco y detalle rosa',
    surfaceHex: '#121216',
    inkHex: '#FFFFFF',
    accentHex: '#FF81F3',
  },
  rosa: {
    label: 'Rosa',
    subtitle: 'Edición #FF81F3 · Grabado en blanco puro',
    surfaceHex: '#FF81F3',
    inkHex: '#FFFFFF',
    accentHex: '#FFFFFF',
  },
};

export const OCCASION_PRESETS: OccasionPreset[] = [
  {
    id: 'verano',
    label: 'Verano',
    engraving: "VERANO '27 · FORMENTERA",
    uid: 'BC-MEM-2027-084',
    description: 'Todo el verano del grupo reunido y sellado en una tarjeta para cada amigo.',
    featuredMemoryIndex: 0,
  },
  {
    id: 'concierto',
    label: 'Concierto',
    engraving: 'WORLD TOUR · MADRID',
    uid: 'BC-MEM-2027-119',
    description: 'El recuerdo físico definitivo de un concierto o gira, listo para colaboraciones con artistas.',
    featuredMemoryIndex: 1,
  },
  {
    id: 'viaje',
    label: 'Viaje',
    engraving: 'ROAD TRIP · COSTA SUR',
    uid: 'BC-MEM-2027-203',
    description: 'Un único álbum compartido de toda la ruta, sin fotos perdidas por el camino.',
    featuredMemoryIndex: 2,
  },
  {
    id: 'regalo',
    label: 'Regalo',
    engraving: 'FELICES 55, PAPÁ',
    uid: 'BC-MEM-2027-012',
    description: 'Un regalo físico irrepetible con las mejores fotos y vídeos reunidos por toda la familia.',
    featuredMemoryIndex: 3,
  },
];

export const MEMORY_PHOTOS: MemoryPhotoSpec[] = [
  {
    id: 'mem-verano',
    url: '/memories/verano.png',
    author: '@mateo',
    timestamp: '18 AGO · 20:42',
    caption: 'Último baño en la cala',
    occasion: 'verano',
  },
  {
    id: 'mem-concierto',
    url: '/memories/concierto.png',
    author: '@lucas',
    timestamp: '24 SEP · 23:18',
    caption: 'El bis de luces blancas',
    occasion: 'concierto',
  },
  {
    id: 'mem-viaje',
    url: '/memories/viaje.png',
    author: '@sofia',
    timestamp: '04 JUL · 19:55',
    caption: 'Km 312 rumbo al sur',
    occasion: 'viaje',
  },
  {
    id: 'mem-regalo',
    url: '/memories/regalo.png',
    author: '@elena',
    timestamp: '12 MAY · 15:10',
    caption: 'Brindis de cumpleaños',
    occasion: 'regalo',
  },
  {
    id: 'mem-noche',
    url: '/memories/noche.png',
    author: '@marcos',
    timestamp: '21 AGO · 22:05',
    caption: 'Cena en la azotea',
    occasion: 'verano',
  },
  {
    id: 'mem-festival',
    url: '/memories/festival.png',
    author: '@claudia',
    timestamp: '30 JUL · 21:30',
    caption: 'Confeti al caer el sol',
    occasion: 'concierto',
  },
];

export const COLOR_SWATCHES: ColorSwatchSpec[] = [
  {
    id: 'white',
    name: 'Blanco',
    role: 'Base espacial · Packaging y lienzo principal',
    proportion: '75%',
    hex: '#FFFFFF',
    rgb: '255, 255, 255',
    cmyk: '0, 0, 0, 0',
    textDark: true,
  },
  {
    id: 'black',
    name: 'Negro',
    role: 'Tipografía · Contraste arquitectónico',
    proportion: '20%',
    hex: '#0A0A0C',
    rgb: '10, 10, 12',
    cmyk: '75, 68, 65, 88',
    textDark: false,
  },
  {
    id: 'pink',
    name: 'Rosa Brocards',
    role: 'Firma óptica · Pulso NFC y acento',
    proportion: '5%',
    hex: '#FF81F3',
    rgb: '255, 129, 243',
    cmyk: '0, 56, 0, 0',
    textDark: true,
  },
];

export const ANATOMY_LAYERS = [
  {
    id: 'front' as const,
    code: 'CAPA 01',
    name: 'Lámina Frontal Metálica',
    detail: 'Aluminio anodizado de 0.35 mm con grabado láser de alta precisión B-C.',
  },
  {
    id: 'coil' as const,
    code: 'CAPA 02',
    name: 'Antena NFC Pasiva',
    detail: 'Bobina de inducción calibrada en #FF81F3. Lee al instante sin batería ni carga.',
  },
  {
    id: 'core' as const,
    code: 'CAPA 03',
    name: 'Núcleo de Memoria Sellada',
    detail: 'Chip criptográfico NTAG vinculado al álbum compartido y a todas sus tarjetas.',
  },
  {
    id: 'back' as const,
    code: 'CAPA 04',
    name: 'Lámina Trasera & Tap-Zone',
    detail: 'Acabado cepillado continuo con diana trasera para acercar cualquier iPhone o Android.',
  },
];
