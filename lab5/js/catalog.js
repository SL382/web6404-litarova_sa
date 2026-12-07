// Асинхронная загрузка каталога + периодическое обновление
const grid      = document.getElementById('catalog-grid');
const statusEl  = document.getElementById('catalog-status');
const refreshBt = document.getElementById('catalog-refresh');

function renderBooks(books) {
    grid.innerHTML = '';
    books.forEach((b) => {
        const card = document.createElement('article');
        card.className = 'catalog-grid__card';
        card.innerHTML = `
            <img src="${b.image}" alt="${b.title}" class="catalog-grid__cover">
            <p class="catalog-grid__author">${b.author}</p>
            <h3 class="catalog-grid__title">${b.title}</h3>
            <p class="catalog-grid__genre">${b.genre}</p>
            <p class="catalog-grid__price">${b.price} ₽</p>`;
        grid.appendChild(card);
    });
}

async function loadCatalog() {
    statusEl.className = 'catalog-status';
    statusEl.textContent = 'Загрузка каталога...';
    try {
        const response = await fetch(`${API_URL}/books`);
        if (!response.ok) {
            throw new Error(`Сервер вернул ошибку ${response.status}`);
        }
        const json = await response.json();
        if (!Array.isArray(json.data) || json.data.length === 0) {
            throw new Error('Сервер вернул пустой каталог');
        }
        renderBooks(json.data);
        statusEl.textContent = 'Каталог обновлён: ' + new Date().toLocaleTimeString('ru-RU');
    } catch (err) {
        console.error(err);
        statusEl.classList.add('catalog-status--error');
        statusEl.textContent = 'Не удалось загрузить каталог: ' + err.message +
            '. Проверьте, что сервер запущен. Повторим попытку позже.';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadCatalog();
    setInterval(loadCatalog, REFRESH_INTERVAL_MS);
    refreshBt.addEventListener('click', loadCatalog);
});
