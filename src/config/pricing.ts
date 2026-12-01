/**
 * ВСЕ ЦЕНЫ И КОЭФФИЦИЕНТЫ КАЛЬКУЛЯТОРА — ЗДЕСЬ.
 * Данные вымышленные (демо-проект). Меняй числа, остальной код трогать не нужно.
 */

export type RepairType = 'cosmetic' | 'capital' | 'design';

/** Валюта показа */
export const CURRENCY = 'EUR';

/** Ставка за 1 м² по типу ремонта, € */
export const RATE_PER_M2: Record<RepairType, number> = {
  cosmetic: 250, // покраска, обои, пол, без перепланировки
  capital: 520, // замена коммуникаций, стяжка, выравнивание, плитка
  design: 850, // капитальный + авторские материалы и индивидуальные решения
};

/** Коэффициент по количеству комнат (больше комнат — больше стен, дверей, углов). 5 = «5 и больше» */
export const ROOMS_FACTOR: Record<number, number> = {
  1: 0.95,
  2: 1.0,
  3: 1.04,
  4: 1.08,
  5: 1.12,
};

/** Дизайн-проект, € за 1 м² (добавляется к базовой стоимости) */
export const DESIGN_PROJECT_PER_M2 = 35;

/** Вилка итоговой цены: «от» = база × low, «до» = база × high */
export const SPREAD = { low: 0.92, high: 1.12 };

/** Допустимая площадь, м² */
export const AREA_LIMITS = { min: 20, max: 300 };

/** До чего округлять итог, € */
export const ROUND_TO = 100;

/** Цены «от» для карточек услуг. unit: 'm2' — за м², 'fixed' — за объект */
export const SERVICE_FROM = {
  cosmetic: { price: RATE_PER_M2.cosmetic, unit: 'm2' },
  capital: { price: RATE_PER_M2.capital, unit: 'm2' },
  design: { price: RATE_PER_M2.design, unit: 'm2' },
  bathroom: { price: 6900, unit: 'job' },
  engineering: { price: 45, unit: 'point' },
  designProject: { price: DESIGN_PROJECT_PER_M2, unit: 'm2' },
} as const;
