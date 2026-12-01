import {
  AREA_LIMITS,
  DESIGN_PROJECT_PER_M2,
  RATE_PER_M2,
  ROOMS_FACTOR,
  ROUND_TO,
  SPREAD,
  type RepairType,
} from '../config/pricing';

export interface CalcInput {
  area: number;
  type: RepairType;
  rooms: number;
  design: boolean;
}

export interface CalcResult {
  min: number;
  max: number;
}

export function isRepairType(x: unknown): x is RepairType {
  return typeof x === 'string' && x in RATE_PER_M2;
}

/** Чистая функция: одинаково работает в браузере (живой пересчёт) и на сервере (проверка заявки). */
export function calculate(input: CalcInput): CalcResult | null {
  const { area, type, rooms, design } = input;
  if (!Number.isFinite(area) || area < AREA_LIMITS.min || area > AREA_LIMITS.max) return null;
  if (!isRepairType(type)) return null;
  const r = Math.min(5, Math.max(1, Math.round(rooms)));

  let base = area * RATE_PER_M2[type] * ROOMS_FACTOR[r];
  if (design) base += area * DESIGN_PROJECT_PER_M2;

  const round = (v: number) => Math.round(v / ROUND_TO) * ROUND_TO;
  return { min: round(base * SPREAD.low), max: round(base * SPREAD.high) };
}
