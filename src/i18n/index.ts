import sk from './sk.json';
import ru from './ru.json';
import en from './en.json';

export const languages = { sk: 'Slovenčina', ru: 'Русский', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'sk';

const dict = { sk, ru, en } as const;

export function isLang(x: string | undefined): x is Lang {
  return !!x && x in languages;
}

/** Достаёт значение по пути: get('sk', 'services.items') */
export function get<T = any>(lang: Lang, key: string): T {
  return key.split('.').reduce<any>((o, k) => o?.[k], dict[lang]) as T;
}

/** Строка по пути: t('ru', 'nav.faq') */
export function t(lang: Lang, key: string): string {
  const v = get(lang, key);
  return typeof v === 'string' ? v : key;
}
