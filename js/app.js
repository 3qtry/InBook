document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const THEME_STORAGE_KEY = 'infbook_theme';

    // Элементы интерфейса
    const menuItems = document.querySelectorAll('.menu-item');
    const homeLink = document.getElementById('homeLink');
    const infoBtn = document.getElementById('infoBtn');
    const infoModal = document.getElementById('infoModal');
    const infoModalClose = document.getElementById('infoModalClose');
    const themeToggle = document.getElementById('themeToggle');
    const iconTheme = themeToggle ? themeToggle.querySelector('i') : null;
    const burgerBtn = document.getElementById('burgerBtn');
    const headerNav = document.getElementById('headerNav');

    // Управление мобильным бургер-меню
    function closeMobileNav() {
        if (!headerNav || !burgerBtn) return;
        headerNav.classList.remove('open');
        burgerBtn.setAttribute('aria-expanded', 'false');
        const burgerIcon = burgerBtn.querySelector('i');
        if (burgerIcon) {
            burgerIcon.className = 'ci-Hamburger_MD';
        }
    }

    function toggleMobileNav() {
        if (!headerNav || !burgerBtn) return;
        const isOpen = headerNav.classList.toggle('open');
        burgerBtn.setAttribute('aria-expanded', String(isOpen));
        const burgerIcon = burgerBtn.querySelector('i');
        if (burgerIcon) {
            burgerIcon.className = isOpen ? 'ci-Close_MD' : 'ci-Hamburger_MD';
        }
    }

    window.closeMobileNav = closeMobileNav;

    if (burgerBtn) {
        burgerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMobileNav();
        });
    }

    // Закрытие бургер-меню при клике вне шапки
    document.addEventListener('click', (e) => {
        if (headerNav && headerNav.classList.contains('open')) {
            if (!e.target.closest('.header')) {
                closeMobileNav();
            }
        }
    });

    // Обработчики для пунктов меню
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.dataset.tab;
            window.switchTab(tabId);
        });
    });

    // Возврат на главную при клике на логотип
    if (homeLink) {
        homeLink.addEventListener('click', (e) => {
            e.preventDefault();
            window.switchTab('home');
        });
    }

    // Модальное окно «О платформе»
    function openInfoModal() {
        window.AppUtils.showModal('infoModal');
    }

    function closeInfoModal() {
        window.AppUtils.hideModal('infoModal');
    }

    if (infoBtn) infoBtn.addEventListener('click', openInfoModal);
    if (infoModalClose) infoModalClose.addEventListener('click', closeInfoModal);
    if (infoModal) {
        infoModal.addEventListener('click', (e) => {
            if (e.target === infoModal) closeInfoModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (infoModal && infoModal.classList.contains('active')) {
                closeInfoModal();
            }
            if (headerNav && headerNav.classList.contains('open')) {
                closeMobileNav();
            }
        }
    });

    // Переключение и сохранение темы
    function applyTheme(theme) {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            if (iconTheme) iconTheme.className = 'ci-Moon';
        } else {
            document.documentElement.removeAttribute('data-theme');
            if (iconTheme) iconTheme.className = 'ci-Sun';
        }
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch (err) {
            console.warn('Не удалось сохранить тему в localStorage:', err);
        }
    }

    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    applyTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(currentTheme);
        });
    }

    // Отрисовка стартовой вкладки
    window.switchTab('home');
});
