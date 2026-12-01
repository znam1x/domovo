/** Демо-заглушка: форма проверяется в браузере, ничего никуда не отправляется. */
document.querySelectorAll<HTMLFormElement>('form[data-lead]').forEach((form) => {
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const idleLabel = button.textContent ?? '';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.dataset.state = '';
    if (!form.reportValidity()) {
      status.textContent = form.dataset.msgError ?? '';
      status.dataset.state = 'error';
      return;
    }
    button.disabled = true;
    button.textContent = form.dataset.msgSending ?? '…';
    setTimeout(() => {
      form.reset();
      status.textContent = form.dataset.msgOk ?? 'OK';
      status.dataset.state = 'ok';
      button.disabled = false;
      button.textContent = idleLabel;
    }, 700);
  });
});
