document.addEventListener('DOMContentLoaded', () => {

    // Элементы
    const authBtn = document.getElementById('authBtn');
    const loginModal = document.getElementById('loginModal');
    const loginModalClose = document.getElementById('loginModalClose');
    const loginModalContent = document.getElementById('loginModalContent');
    const contentArea = document.getElementById('contentArea');

    // Состояние пользователя
    let isLoggedIn = false;
    let currentUser = null;  // { login, password, email }

    // Работа с пользователем
    function getUserData() {
        return currentUser ? { ...currentUser } : null;
    }
    function updateUserData(newData) {
        if (currentUser) {
            Object.assign(currentUser, newData);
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
                loginModalContent.innerHTML = '<p style="color:red;">Не удалось загрузить форму входа. Попробуйте позже.</p>';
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
                    login: login,
                    password: password,
                    email: login + '@example.com'
                };
                isLoggedIn = true;
                updateAuthButton();
                closeLoginModal();
                window.switchTab('home');
                // Приветственное уведомление
                showNotification(`Добро пожаловать, ${login}!`, 'success');
            } else {
                alert('Пожалуйста, заполните оба поля.');
            }
        });
    }

    // Открытие/закрытие модалки входа
    function openLoginModal() {
        loginModal.classList.add('active');
        loadLoginForm();
    }
    function closeLoginModal() {
        loginModal.classList.remove('active');
    }

    // Обновление кнопки авторизации
    function updateAuthButton() {
        authBtn.textContent = (isLoggedIn && currentUser) ? 'Личный кабинет' : 'Вход';
    }

    // Рендер страницы личного кабинета
    function renderProfile() {
        document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
        contentArea.innerHTML = `<div id="profileContainer"></div>`;

        if (window.initProfileMenu) {
            window.initProfileMenu('profileContainer');
        } else {
            console.warn('profile_menu.js не загружен');
        }
    }

    // Выход
    function handleLogout() {
        isLoggedIn = false;
        currentUser = null;
        updateAuthButton();
        window.switchTab('home');
        //Уведомление о выходе из ЛК
        showNotification('Вы вышли из системы.', 'error');
    }

    // Обработчик клика по кнопке "Вход"/"Личный кабинет"
    function handleAuthClick() {
        if (isLoggedIn && currentUser) {
            renderProfile();
        } else {
            openLoginModal();
        }
    }

    // Инициализация
    updateAuthButton();
    authBtn.addEventListener('click', handleAuthClick);
    loginModalClose.addEventListener('click', closeLoginModal);
    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) closeLoginModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && loginModal.classList.contains('active')) closeLoginModal();
    });
    setTimeout(updateAuthButton, 50);

    // Экспорт для profile_menu.js
    window.__profile = {
        isLoggedIn: () => isLoggedIn,
        getUserData: getUserData,
        updateUserData: updateUserData,
        logout: handleLogout,
        renderProfile: renderProfile
    };
});