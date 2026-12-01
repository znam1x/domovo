import type { RepairType } from '../config/pricing';

export type Room = 'living' | 'kitchen' | 'bathroom' | 'bedroom' | 'kids' | 'hallway';

/** Демо-объекты портфолио: одна комната = один проект. area — площадь комнаты. Название фото = имя файла в src/assets/photos (без расширения) или ключ в remote-photos.ts. */
export interface Project {
  id: string;
  title: string; // район Братиславы
  room: Room;
  type: RepairType;
  area: number;
  days: number;
  before: string;
  after: string;
}

export const PROJECTS: Project[] = [
  { id: 'p1', title: 'Petržalka', room: 'living', type: 'cosmetic', area: 28, days: 21, before: 'p1-before', after: 'p1-after' },
  { id: 'p2', title: 'Ružinov', room: 'kitchen', type: 'capital', area: 14, days: 30, before: 'p2-before', after: 'p2-after' },
  { id: 'p3', title: 'Staré Mesto', room: 'bathroom', type: 'capital', area: 6, days: 21, before: 'p3-before', after: 'p3-after' },
  { id: 'p4', title: 'Dúbravka', room: 'bedroom', type: 'design', area: 16, days: 28, before: 'p4-before', after: 'p4-after' },
  { id: 'p5', title: 'Karlova Ves', room: 'kids', type: 'cosmetic', area: 12, days: 18, before: 'p5-before', after: 'p5-after' },
  { id: 'p6', title: 'Rača', room: 'hallway', type: 'cosmetic', area: 8, days: 12, before: 'p6-before', after: 'p6-after' },
];
