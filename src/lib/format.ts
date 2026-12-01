import { CURRENCY } from '../config/pricing';

export const LOCALES = { sk: 'sk-SK', ru: 'ru-RU', en: 'en-IE' } as const;

export function money(value: number, lang: keyof typeof LOCALES): string {
  return new Intl.NumberFormat(LOCALES[lang], {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(value);
}

/** Цена для карточек услуг: одинаковый формат «250 €» во всех языках. */
export function priceEur(value: number, lang: keyof typeof LOCALES): string {
  return new Intl.NumberFormat(LOCALES[lang], { maximumFractionDigits: 0 }).format(value) + '\u00a0€';
}
