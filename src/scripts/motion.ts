/** Всё движение сайта: появление, счётчики, наклон 3D-сцены, сборка комнаты по прокрутке. */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// 1. Появление блоков при прокрутке
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      // Блоки выше экрана (например, после перезагрузки на середине страницы) тоже показываем
      if (e.isIntersecting || e.boundingClientRect.top < 0) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }),
  { threshold: 0, rootMargin: '0px 0px -4% 0px' }
);
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

// 2. Счётчики: "12 лет" → число плавно растёт, остальной текст остаётся
if (!reduced) {
  const counters = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        counters.unobserve(e.target);
        const el = e.target as HTMLElement;
        const m = (el.dataset.count ?? '').match(/^(\d+)(.*)$/s);
        if (!m) return;
        const end = Number(m[1]);
        const rest = m[2];
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = clamp((now - t0) / 1400);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(end * eased) + rest;
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    { threshold: 0.6 }
  );
  document.querySelectorAll('[data-count]').forEach((el) => counters.observe(el));
}

// 3. Наклон 3D-сцены за курсором и при прокрутке первого экрана
const tilts = [...document.querySelectorAll<HTMLElement>('[data-tilt]')];
if (tilts.length && !reduced) {
  let tx = 0, ty = 0, ts = 0, cx = 0, cy = 0, cs = 0, raf = 0;
  const loop = () => {
    cx += (tx - cx) * 0.07;
    cy += (ty - cy) * 0.07;
    cs += (ts - cs) * 0.1;
    tilts.forEach((el) => {
      el.style.setProperty('--mx', cx.toFixed(3));
      el.style.setProperty('--my', cy.toFixed(3));
      el.style.setProperty('--sy', cs.toFixed(3));
    });
    const moving = Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(ts - cs) > 0.002;
    raf = moving ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener('pointermove', (e) => {
    tx = (e.clientX / innerWidth - 0.5) * 2;
    ty = (e.clientY / innerHeight - 0.5) * 2;
    kick();
  }, { passive: true });
  addEventListener('scroll', () => { ts = clamp(scrollY / innerHeight); kick(); }, { passive: true });
}

// 4. Сборка комнаты: прогресс прокрутки секции → --p (0…1) и активный шаг
const scrubs = [...document.querySelectorAll<HTMLElement>('[data-scrub]')];
if (reduced) {
  scrubs.forEach((s) => s.setAttribute('data-static', ''));
} else if (scrubs.length) {
  const update = () =>
    scrubs.forEach((s) => {
      const r = s.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = clamp(total > 0 ? -r.top / total : 1);
      s.style.setProperty('--p', p.toFixed(4));
      const steps = s.querySelectorAll('.step');
      const i = Math.min(steps.length - 1, Math.floor(p * steps.length));
      steps.forEach((li, k) => li.classList.toggle('is-active', k === i));
    });
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

// 5. Модальные окна на <dialog> (портфолио, услуги): Esc и focus trap даёт браузер, фокус возвращаем сами
export {}; // делает файл модулем, чтобы не конфликтовать с глобальными именами
let opener: HTMLElement | null = null;
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const el = t.closest<HTMLElement>('[data-open]');
  if (el) {
    const dlg = document.getElementById(el.dataset.open!) as HTMLDialogElement | null;
    if (dlg) { e.preventDefault(); opener = el; dlg.showModal(); }
    return;
  }
  if (t.closest('[data-close]')) (t.closest('dialog') as HTMLDialogElement).close();
  else if (t instanceof HTMLDialogElement && t.classList.contains('pd')) t.close();
});
document.querySelectorAll<HTMLDialogElement>('dialog.pd').forEach((d) =>
  d.addEventListener('close', () => opener?.focus())
);

// 6. Вкладки процесса: клик → шаг открывается, комната и прокрутка подстраиваются; стрелки двигают фокус
document.querySelectorAll<HTMLElement>('[data-scrub]').forEach((sec) => {
  const steps = [...sec.querySelectorAll<HTMLElement>('.step')];
  const buttons = steps.map((li) => li.querySelector<HTMLButtonElement>('button')!);
  const sync = () => steps.forEach((li, k) => buttons[k].setAttribute('aria-expanded', String(li.classList.contains('is-active'))));
  new MutationObserver(sync).observe(sec, { subtree: true, attributes: true, attributeFilter: ['class'] });
  sync();
  buttons.forEach((b, k) => {
    b.addEventListener('click', () => {
      steps.forEach((li, j) => li.classList.toggle('is-active', j === k));
      sync();
      if (!sec.hasAttribute('data-static')) {
        const top = sec.getBoundingClientRect().top + scrollY;
        const total = sec.offsetHeight - innerHeight;
        scrollTo({ top: top + ((k + 0.5) / steps.length) * total, behavior: reduced ? 'auto' : 'smooth' });
      }
    });
    b.addEventListener('keydown', (e) => {
      const to = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? k + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? k - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? steps.length - 1 : -1;
      if (to < 0) return;
      e.preventDefault();
      buttons[(to + steps.length) % steps.length].focus();
    });
  });
});
