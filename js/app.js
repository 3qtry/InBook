document.addEventListener('DOMContentLoaded', () => {

    // Элементы
    const menuItems = document.querySelectorAll('.menu-item');
    const contentArea = document.getElementById('contentArea');
    const homeLink = document.getElementById('homeLink');
    const infoBtn = document.getElementById('infoBtn');
    const infoModal = document.getElementById('infoModal');
    const infoModalClose = document.getElementById('infoModalClose');
    const themeToggle = document.getElementById('themeToggle');
    const iconTheme = themeToggle.querySelector('i');

    // Обработчики для меню
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.dataset.tab;
            window.switchTab(tabId);
        });
    });

    // Возврат на главную при клике на название
    homeLink.addEventListener('click', (e) => {
        e.preventDefault();
        window.switchTab('home');
    });

    // Модальное окно (инфо)
    function openInfoModal() {
        infoModal.classList.add('active');
    }
    function closeInfoModal() {
        infoModal.classList.remove('active');
    }

    infoBtn.addEventListener('click', openInfoModal);
    infoModalClose.addEventListener('click', closeInfoModal);
    infoModal.addEventListener('click', (e) => {
        if (e.target === infoModal) closeInfoModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && infoModal.classList.contains('active')) closeInfoModal();
    });

    // Переключение темы
    applyTheme('light');

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(currentTheme);
    });

    function applyTheme(theme) {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            iconTheme.className = 'ci-Moon';
        } else {
            document.documentElement.removeAttribute('data-theme');
            iconTheme.className = 'ci-Sun';
        }
    }

    // Стартовая вкладка
    window.switchTab('home');
});