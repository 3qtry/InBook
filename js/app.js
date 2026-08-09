document.addEventListener('DOMContentLoaded', () => {

    // === Элементы ===
    const menuItems = document.querySelectorAll('.menu-item');
    const contentArea = document.getElementById('contentArea');
    const homeLink = document.getElementById('homeLink');
    const infoBtn = document.getElementById('infoBtn');
    const infoModal = document.getElementById('infoModal');
    const infoModalClose = document.getElementById('infoModalClose');
    const authBtn = document.getElementById('authBtn');
    const themeToggle = document.getElementById('themeToggle');
    const iconTheme = themeToggle.querySelector('i');
    const loginModal = document.getElementById('loginModal');
    const loginModalClose = document.getElementById('loginModalClose');
    const loginModalContent = document.getElementById('loginModalContent');

    let isLoggedIn = false; // флаг авторизации

    // Данные для вкладок
    const tabContent = {
        home: '<h1>Главная</h1><p>Добро пожаловать на главную страницу.</p>',
        textbook: '<h1>Учебник</h1><p>Здесь будут материалы учебника.</p>',
        practice: '<h1>Практика</h1><p>Интерактивные упражнения и задачи.</p>',
        tests: '<h1>Тесты</h1><p>Проверьте свои знания.</p>',
        collections: '<h1>Подборки</h1><p>Подборки материалов по темам.</p>',
        articles: '<h1>Статьи</h1><p>Полезные статьи и обзоры.</p>'
    };

    // Функция переключения вкладки
    function switchTab(tabId) {
        // Убираем активный класс у всех
        menuItems.forEach(item => item.classList.remove('active'));
        // Находим элемент меню с соответствующим data-tab и добавляем активный
        const activeItem = Array.from(menuItems).find(item => item.dataset.tab === tabId);
        if (activeItem) activeItem.classList.add('active');

        // Меняем содержимое контентной области
        if (tabContent[tabId]) {
            contentArea.innerHTML = tabContent[tabId];
        } else {
            contentArea.innerHTML = '<h1>Страница не найдена</h1><p>Извините, такой вкладки нет.</p>';
        }
    }

    // Обработчики для меню
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.dataset.tab;
            switchTab(tabId);
        });
    });

    // Возврат на главную при клике на название
    homeLink.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab('home');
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
    // Закрытие по клику на фон
    infoModal.addEventListener('click', (e) => {
        if (e.target === infoModal) closeInfoModal();
    });
    // Закрытие по Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && infoModal.classList.contains('active')) closeInfoModal();
    });

    // Модальное окно (вход)
    function openLoginModal() {
        loginModal.classList.add('active');
        renderLoginModalContent();
    }
    function closeLoginModal() {
        loginModal.classList.remove('active');
    }

    function renderLoginModalContent() {
        if (isLoggedIn) {
            loginModalContent.innerHTML = `
                <div class="login-status">
                    <h2>Личный кабинет</h2>
                    <p>Вы уже вошли в систему</p>
                    <button class="btn-primary" id="logoutBtn">Выйти</button>
                </div>
            `;
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => {
                    isLoggedIn = false;
                    authBtn.textContent = 'Вход/Регистрация';
                    closeLoginModal();
                });
            }
        } else {
            loginModalContent.innerHTML = `
                <h2>Вход</h2>
                <form class="login-form" id="loginForm">
                    <div>
                        <label for="loginInput">Логин</label>
                        <input type="text" id="loginInput" placeholder="Введите логин" required>
                    </div>
                    <div>
                        <label for="passwordInput">Пароль</label>
                        <input type="password" id="passwordInput" placeholder="Введите пароль" required>
                    </div>
                    <button type="submit" class="btn-primary">Войти</button>
                </form>
            `;

            const loginForm = document.getElementById('loginForm');
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const login = document.getElementById('loginInput').value.trim();
                const password = document.getElementById('passwordInput').value.trim();

                // Простая проверка на вход (что в полях что-то введено)
                if (login && password) {
                    isLoggedIn = true;
                    authBtn.textContent = 'Личный кабинет';
                    closeLoginModal();
                } else {
                    alert('Пожалуйста, заполните оба поля.');
                }
            })
        }
    }

    // Открытие модального окна по кнопке "Вход" или "Личный кабинет"
    authBtn.addEventListener('click', openLoginModal);
    // Закрытие модального окна
    loginModalClose.addEventListener('click', closeLoginModal);
    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) closeLoginModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && loginModal.classList.contains('active')) closeLoginModal();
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

    switchTab('home');

});