document.addEventListener('DOMContentLoaded', () => {

    // Элементы
    const authBtn = document.getElementById('authBtn');
    const loginModal = document.getElementById('loginModal');
    const loginModalClose = document.getElementById('loginModalClose');
    const loginModalContent = document.getElementById('loginModalContent');
    const contentArea = document.getElementById('contentArea');

    // Состояние
    let isLoggedIn = false;
    let currentUserName = null; // Имя пользователя

    // Данные для вкладок
    const tabContent = {
        home: '<h1>Главная</h1><p>Добро пожаловать на главную страницу.</p>',
        textbook: '<h1>Учебник</h1><p>Здесь будут материалы учебника.</p>',
        practice: '<h1>Практика</h1><p>Интерактивные упражнения и задачи.</p>',
        tests: '<h1>Тесты</h1><p>Проверьте свои знания.</p>',
        collections: '<h1>Подборки</h1><p>Подборки материалов по темам.</p>',
        articles: '<h1>Статьи</h1><p>Полезные статьи и обзоры.</p>'
    };

    function switchTab(tabId) {
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => item.classList.remove('active'));
        const activeItem = Array.from(menuItems).find(item => item.dataset.tab === tabId);
        if (activeItem) activeItem.classList.add('active');

        if (tabContent[tabId]) {
            contentArea.innerHTML = tabContent[tabId];
        } else {
            contentArea.innerHTML = '<h1>Страница не найдена</h1><p>Извините, такой вкладки нет.</p>';
        }
    }

    // Рендер формы входа
    function renderLoginForm() {
        loginModalContent.innerHTML = `
            <h2>Вход</h2>
            <form class="login-form" id="loginForm">
                <div>
                    <label for="loginInput">Логин</label>
                    <input type="text" id="loginInput" placeholder="Введите логин" required autofocus>
                </div>
                <div>
                    <label for="passwordInput">Пароль</label>
                    <input type="password" id="passwordInput" placeholder="Введите пароль" required>
                </div>
                <button type="submit" class="btn-primary">Войти</button>
            </form>
        `;

        const loginForm = document.getElementById('loginForm');
        const loginInput = document.getElementById('loginInput');
        const passwordInput = document.getElementById('passwordInput');

        // Автофокус на поле логина
        if (loginInput) setTimeout(() => loginInput.focus(), 100);

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const login = loginInput.value.trim();
            const password = passwordInput.value.trim();

            if (login && password) {
                // Успешный вход
                isLoggedIn = true;
                currentUserName = { login };
                updateAuthButton();
                closeLoginModal();
                // Показываем приветствие на главной (опционально)
                switchTab('home');
                // Добавляем краткое уведомление о входе
                const welcomeMsg = document.createElement('div');
                welcomeMsg.className = 'msg-welcome'
                welcomeMsg.textContent = `Добро пожаловать, ${login}!`;
                const contentFirstChild = contentArea.firstChild;
                if (contentFirstChild) {
                    contentArea.insertBefore(welcomeMsg, contentFirstChild);
                } else {
                    contentArea.appendChild(welcomeMsg);
                }
                // Автоматически скрываем уведомление через 2 секунды
                setTimeout(() => {
                    if (welcomeMsg.parentNode) welcomeMsg.remove();
                }, 2000);
            } else {
                alert('Пожалуйста, заполните оба поля.');
            }
        });
    }

    // Открытие / закрытие модального окна входа
    function openLoginModal() {
        loginModal.classList.add('active');
        renderLoginForm();
    }

    function closeLoginModal() {
        loginModal.classList.remove('active');
    }

    // Обновление текста кнопки входа
    function updateAuthButton() {
        if (isLoggedIn && currentUserName) {
            authBtn.textContent = 'Личный кабинет';
        } else {
            authBtn.textContent = 'Вход';
        }
    }

    // Рендер страницы профиля
    function renderProfile() {
        // Убираем активные классы у пунктов меню
        document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));

        contentArea.innerHTML = `
        <div class="profile-container">
            <h1>Личный кабинет</h1>
            <div class="profile-card">
                <div class="profile-field">
                    <span>Имя пользователя</span>
                    <span>${currentUserName ? currentUserName.login : '—'}</span>
                </div>
                <div class="profile-field">
                    <span>Дата регистрации</span>
                    <span>01.01.2025</span>
                </div>
                <div class="profile-field">
                    <span>Всего активностей</span>
                    <span>42</span>
                </div>
                <div class="profile-field">
                    <span>Рейтинг</span>
                    <span>1500</span>
                </div>
            </div>
            <div style="margin-top: 24px;">
                <button class="btn-primary btn-logout" id="logoutBtn">Выход</button>
            </div>
        </div>
        `;

        // Обработчик для кнопки выхода
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }
    }

    // Выход из системы
    function handleLogout() {
        isLoggedIn = false;
        currentUserName = null;
        updateAuthButton();
        // Возвращаемся на главную
        switchTab('home');
        // Показываем уведомление о выходе
        const logoutMsg = document.createElement('div');
        logoutMsg.className = 'msg-logout'
        logoutMsg.textContent = 'Вы вышли из системы.';
        const contentFirstChild = contentArea.firstChild;
        if (contentFirstChild) {
            contentArea.insertBefore(logoutMsg, contentFirstChild);
        } else {
            contentArea.appendChild(logoutMsg);
        }
        setTimeout(() => {
            if (logoutMsg.parentNode) logoutMsg.remove();
        }, 3000);
    }

    // Обработчик клика по кнопке "Вход" / "Личный кабинет"
    function handleAuthClick() {
        if (isLoggedIn) {
            // Показать профиль
            renderProfile();
        } else {
            // Открыть модалку входа
            openLoginModal();
        }
    }

    // Инициализация: восстановление состояния кнопки
    updateAuthButton();

    // Кнопка авторизации
    authBtn.addEventListener('click', handleAuthClick);

    // Закрытие модалки по крестику
    loginModalClose.addEventListener('click', closeLoginModal);

    // Закрытие по клику на фон
    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) closeLoginModal();
    });

    // Закрытие по Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && loginModal.classList.contains('active')) {
            closeLoginModal();
        }
    });

    setTimeout(updateAuthButton, 50);
    // Сохраняем ссылки на функции для возможного использования из консоли
    window.__profile = {
        isLoggedIn: () => isLoggedIn,
        currentUserName: () => currentUserName,
        logout: handleLogout,
        renderProfile
    };

});