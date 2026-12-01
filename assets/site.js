const modelSearch = document.querySelector('[data-model-search]');
if (modelSearch) {
  modelSearch.hidden = false;
  const input = modelSearch.querySelector('input');
  const rows = [...document.querySelectorAll('[data-model-row]')];
  const status = document.querySelector('[data-model-status]');
  input.addEventListener('input', () => {
    const query = input.value.toLocaleLowerCase('ru').trim();
    let visible = 0;
    for (const row of rows) {
      row.hidden = !row.textContent.toLocaleLowerCase('ru').includes(query);
      if (!row.hidden) visible += 1;
    }
    status.textContent = visible ? `Найдено моделей: ${visible} из ${rows.length}` : 'Модели не найдены. Измените запрос.';
  });
}
const mobileMenu = document.querySelector('.mobile-nav');
if (mobileMenu) {
  mobileMenu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu.open) {
      mobileMenu.open = false;
      mobileMenu.querySelector('summary').focus();
    }
  });
}
