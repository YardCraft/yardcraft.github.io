const details = document.querySelector('.bank-details');
const controls = document.querySelector('.support-actions');
const status = controls.querySelector('[role="status"]');

controls.hidden = false;
for (const button of controls.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    status.textContent = '';
    const text = button.dataset.copy === 'account'
      ? details.querySelector('[data-account]').textContent.trim()
      : Array.from(details.children, row =>
        row.querySelector('dt').textContent.trim() + ': ' + row.querySelector('dd').textContent.trim()).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Скопировано';
    } catch {
      status.textContent = 'Не удалось скопировать. Выделите нужные реквизиты и скопируйте их вручную.';
    }
  });
}
