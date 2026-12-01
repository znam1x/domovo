import { AREA_LIMITS } from '../config/pricing';
import { isRepairType, type CalcInput } from './calc';

export interface LeadInput {
  name: string;
  phone: string;
  comment: string;
  lang: 'sk' | 'ru' | 'en';
  calc: CalcInput | null;
}

export type LeadErrors = Partial<Record<'name' | 'phone' | 'comment' | 'calc', string>>;

const PHONE_RE = /^\+?[0-9\s().-]{7,25}$/;

/** Серверная валидация: ничему из браузера не доверяем. */
export function validateLead(raw: unknown):
  | { ok: true; data: LeadInput }
  | { ok: false; errors: LeadErrors } {
  const errors: LeadErrors = {};
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const name = typeof o.name === 'string' ? o.name.trim() : '';
  const phone = typeof o.phone === 'string' ? o.phone.trim() : '';
  const comment = typeof o.comment === 'string' ? o.comment.trim() : '';
  const lang = o.lang === 'ru' || o.lang === 'en' || o.lang === 'sk' ? o.lang : 'sk';

  if (name.length < 2 || name.length > 80) errors.name = 'invalid';
  const digits = phone.replace(/\D/g, '');
  if (!PHONE_RE.test(phone) || digits.length < 7 || digits.length > 15) errors.phone = 'invalid';
  if (comment.length > 1000) errors.comment = 'too_long';

  let calc: CalcInput | null = null;
  if (o.calc && typeof o.calc === 'object') {
    const c = o.calc as Record<string, unknown>;
    const area = Number(c.area);
    const rooms = Number(c.rooms);
    if (
      Number.isFinite(area) && area >= AREA_LIMITS.min && area <= AREA_LIMITS.max &&
      isRepairType(c.type) && Number.isInteger(rooms) && rooms >= 1 && rooms <= 5
    ) {
      calc = { area, type: c.type, rooms, design: c.design === true };
    } else {
      errors.calc = 'invalid';
    }
  }

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { name, phone, comment, lang, calc } };
}
