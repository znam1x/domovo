/**
 * Открытые фото с Unsplash (Unsplash License: бесплатно, в т.ч. коммерчески; указание автора не обязательно, но мы указываем).
 * Фото «до» и «после» — разные помещения одного типа (иллюстрации). Свои фото клади в src/assets/photos под тем же именем, они приоритетнее.
 */
export const REMOTE_PHOTOS: Record<string, { id: string; author: string }> = {
  // гостиная
  'p1-before': { id: '1634586648651-f1fb9ec10d90', author: 'Stefan Lehner' },
  'p1-after': { id: '1665249934445-1de680641f50', author: 'Danilo Rios' },
  // кухня
  'p2-before': { id: '1618832515490-e181c4794a45', author: 'immo RENOVATION' },
  'p2-after': { id: '1601760561441-16420502c7e0', author: 'Clay Elliot' },
  // ванная
  'p3-before': { id: '1718816281207-3b253cff549a', author: 'Steffen Lemmerzahl' },
  'p3-after': { id: '1733426107854-ee00a25d72a7', author: 'Murad Kerimli' },
  // спальня
  'p4-before': { id: '1444419988131-046ed4e5ffd6', author: 'Nolan Issac' },
  'p4-after': { id: '1616594039964-ae9021a400a0', author: 'Spacejoy' },
  // детская
  'p5-before': { id: '1707725669525-d925dc9e9010', author: 'Steffen Lemmerzahl' },
  'p5-after': { id: '1763478958800-3a2a6321f645', author: 'Shoham Avisrur' },
  // коридор
  'p6-before': { id: '1718816281270-ed6ef8357859', author: 'Steffen Lemmerzahl' },
  'p6-after': { id: '1735448214394-ec09553a6458', author: 'Declan Sun' },
};
export const remoteUrl = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;
