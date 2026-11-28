document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const USER_STORAGE_KEY = 'infbook_user';

    // Элементы
    const authBtn = document.getElementById('authBtn');
    const loginModal = document.getElementById('loginModal');
    const loginModalClose = document.getElementById('loginModalClose');
    const loginModalContent = document.getElementById('loginModalContent');
    const contentArea = document.getElementById('contentArea');

    // Состояние пользователя
    let isLoggedIn = false;
    let currentUser = null; // { login, password, email }

    function loadStoredUser() {
        try {
            const stored = localStorage.getItem(USER_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed && parsed.login) {
                    currentUser = parsed;
                    isLoggedIn = true;
                }
            }
        } catch (err) {
            console.warn('Ошибка чтения профиля из localStorage:', err);
        }
    }

    function saveStoredUser() {
        try {
            if (isLoggedIn && currentUser) {
                localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
            } else {
                localStorage.removeItem(USER_STORAGE_KEY);
            }
        } catch (err) {
            console.warn('Ошибка сохранения профиля в localStorage:', err);
        }
    }

    function getUserData() {
        return currentUser ? { ...currentUser } : null;
    }

    function updateUserData(newData) {
        if (currentUser) {
            Object.assign(currentUser, newData);
            saveStoredUser();
        }
    }

    // Загрузка формы входа
    function loadLoginForm() {
        return fetch('forms/login_form.html')
            .then(response => {
                if (!response.ok) throw new Error('Ошибка загрузки формы входа');
                return response.text();
            })
            .then(html => {
                loginModalContent.innerHTML = html;
                attachLoginFormHandler();
            })
            .catch(error => {
                console.error('Ошибка загрузки login_form.html:', error);
                loginModalContent.innerHTML = '<div class="profile-error"><p>Не удалось загрузить форму входа. Попробуйте позже.</p></div>';
            });
    }

    // Прикрепляем обработчик к загруженной форме
    function attachLoginFormHandler() {
        const loginForm = document.getElementById('loginForm');
        const loginInput = document.getElementById('loginInput');
        const passwordInput = document.getElementById('passwordInput');

        if (!loginForm) return;
        if (loginInput) setTimeout(() => loginInput.focus(), 100);

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const login = loginInput.value.trim();
            const password = passwordInput.value.trim();

            if (login && password) {
                currentUser = {
                    login,
                    password,
                    email: `${login}@example.com`
                };
                isLoggedIn = true;
                saveStoredUser();
                updateAuthButton();
                closeLoginModal();
                window.switchTab('home');
                window.showNotification(`Добро пожаловать, ${login}!`, 'success');
            } else {
                window.showNotification('Пожалуйста, заполните оба поля.', 'error');
            }
        });
    }

    function openLoginModal() {
        window.AppUtils.showModal('loginModal');
        loadLoginForm();
    }

    function closeLoginModal() {
        window.AppUtils.hideModal('loginModal');
    }

    function updateAuthButton() {
        if (!authBtn) return;
        authBtn.textContent = (isLoggedIn && currentUser) ? 'Личный кабинет' : 'Вход';
    }

    // Рендер страницы личного кабинета
    function renderProfile() {
        document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
        if (typeof window.closeMobileNav === 'function') {
            window.closeMobileNav();
        }
        contentArea.innerHTML = '<div id="profileContainer"></div>';

        if (window.initProfileMenu) {
            window.initProfileMenu('profileContainer');
        } else {
            console.warn('profile_menu.js не загружен');
        }
    }

    // Выход из профиля
    function handleLogout() {
        isLoggedIn = false;
        currentUser = null;
        saveStoredUser();
        updateAuthButton();
        window.switchTab('home');
        window.showNotification('Вы вышли из системы.', 'error');
    }

    function handleAuthClick() {
        if (isLoggedIn && currentUser) {
            renderProfile();
        } else {
            openLoginModal();
        }
    }

    // Инициализация
    loadStoredUser();
    updateAuthButton();

    if (authBtn) authBtn.addEventListener('click', handleAuthClick);
    if (loginModalClose) loginModalClose.addEventListener('click', closeLoginModal);
    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) closeLoginModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && loginModal && loginModal.classList.contains('active')) {
            closeLoginModal();
        }
    });

    // Экспорт для profile_menu.js и главной страницы
    window.__profile = {
        isLoggedIn: () => isLoggedIn,
        getUserData,
        updateUserData,
        logout: handleLogout,
        renderProfile
    };
});
