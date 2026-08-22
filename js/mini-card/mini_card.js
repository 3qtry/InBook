// Инициализация обработчиков
function initCardHandlers() {
    // Обработчик кликов по кнопкам wishlist-button
    document.addEventListener('click', function(e) {
        // Ищем ближайшую кнопку с классом .wishlist-button
        const wishlistBtn = e.target.closest('.wishlist-button');
        if (!wishlistBtn) return;

        // Находим иконку внутри кнопки
        const icon = wishlistBtn.querySelector('i');
        if (!icon) return;

        // Переключаем класс active у иконки и у кнопки
        icon.classList.toggle('active');
        wishlistBtn.classList.toggle('active');
    });

    // Обработчик кликов по карточкам (делегирование событий)
    document.addEventListener('click', function(e) {
        // Исключаем клики по кнопкам действий
        if (e.target.closest('.wishlist-button') || 
            e.target.closest('.edit-button') || 
            e.target.closest('.delete-button') ||
            e.target.closest('.add-card-button') ||
            e.target.closest('.modal') ||
            e.target.closest('.modal-overlay')) {
            return;
        }

        const card = e.target.closest('.card');
        if (!card) return;

        // Получаем название карточки
        const title = card.querySelector('.course-title');
        if (!title) return;

        const cardTitle = title.textContent.trim();
        const cardId = card.dataset.cardId || '';

        // Открываем страницу карточки
        openCardPage(cardTitle, cardId);
    });

    // Обработчик кнопки "назад"
    document.addEventListener('click', function(e) {
        const backBtn = e.target.closest('#mcBackBtn');
        if (!backBtn) return;

        e.preventDefault();
        closeCardPage();
    });
}

// Инициализируем при загрузке DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCardHandlers);
} else {
    initCardHandlers();
}

// Предыдущая вкладка для возврата
let previousTab = 'home';

// Открыть страницу карточки
function openCardPage(title, cardId) {
    // Сохраняем текущую вкладку
    const activeTab = document.querySelector('.menu-item.active');
    if (activeTab) {
        previousTab = activeTab.dataset.tab;
    }

    const contentArea = document.getElementById('contentArea');
    if (!contentArea) return;

    // Загружаем контент
    fetch('forms/mini-card/content_mc.html')
        .then(response => response.text())
        .then(html => {
            contentArea.innerHTML = html;
            
            // Устанавливаем заголовок
            const titleElement = document.getElementById('mcContentTitle');
            if (titleElement) {
                titleElement.textContent = title;
            }

            loadCodeEditor();
        });
}

// Загружаем редактор кода
function loadCodeEditor() {
    const placeholder = document.getElementById('codeEditorPlaceholder');
    if (!placeholder) return;

    fetch('forms/mini-card/code_editor_form.html')
        .then(response => response.text())
        .then(html => {
            placeholder.innerHTML = html;
            // Инициализируем логику редактора
            if (window.initCodeEditor) {
                window.initCodeEditor();
            }
        });
}

// Закрыть страницу карточки (вернуться назад)
function closeCardPage() {
    window.switchTab(previousTab);
}
