// general_modules_app.js
(function() {
    // Глобальная функция переключения вкладок
    window.switchTab = function(tabId) {
        const menuItems = document.querySelectorAll('.menu-item');
        const contentArea = document.getElementById('contentArea');
        if (!contentArea) return;

        // Убираем активный класс у всех пунктов меню
        menuItems.forEach(item => item.classList.remove('active'));

        // Активируем выбранный пункт
        const activeItem = Array.from(menuItems).find(item => item.dataset.tab === tabId);
        if (activeItem) activeItem.classList.add('active');

        // Для вкладки "Учебник" загружаем карточку из внешнего файла
        if (tabId === 'textbook') {
            fetch('forms/theory_mini_card_form.html')
                .then(response => {
                    if (!response.ok) throw new Error('Не удалось загрузить карточку');
                    return response.text();
                })
                .then(html => {
                    contentArea.innerHTML = html;
                })
                .catch(error => {
                    console.error('Ошибка загрузки theory_mini_card_form.html:', error);
                    contentArea.innerHTML = '<h1>Учебник</h1><p>Не удалось загрузить материалы.</p>';
                });
            return; // прерываем выполнение, чтобы не подставлять стандартный контент
        }

        // Для остальных вкладок используем статический контент
        const tabContent = {
            home: '<h1>Главная</h1><p>Добро пожаловать на главную страницу.</p>',
            practice: '<h1>Практика</h1><p>Интерактивные упражнения и задачи.</p>',
            tests: '<h1>Тесты</h1><p>Проверьте свои знания.</p>',
            collections: '<h1>Подборки</h1><p>Подборки материалов по темам.</p>',
            articles: '<h1>Статьи</h1><p>Полезные статьи и обзоры.</p>'
        };

        contentArea.innerHTML = tabContent[tabId] || '<h1>Страница не найдена</h1><p>Извините, такой вкладки нет.</p>';
    };

    // Функция показа уведомлений (общая для profile.js и profile_menu.js)
    window.showNotification = function(message, type = 'success') {
        // Создаём контейнер, если его нет
        let container = document.querySelector('.notification-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'notification-container';
            document.body.appendChild(container);
        }

        const notification = document.createElement('div');
        notification.className = type === 'success' ? 'msg-welcome' : 'msg-error';

        const textSpan = document.createElement('span');
        textSpan.textContent = message;
        notification.appendChild(textSpan);

        const closeBtn = document.createElement('button');
        closeBtn.className = 'notification-close';
        closeBtn.innerHTML = '<i class="ci-Close_MD"></i>';
        closeBtn.setAttribute('aria-label', 'Закрыть уведомление');
        notification.appendChild(closeBtn);

        container.appendChild(notification);

        let removeTimer = null;
        let isRemoving = false;

        function removeNotification() {
            if (isRemoving) return;
            isRemoving = true;
            if (removeTimer) clearTimeout(removeTimer);
            notification.classList.add('removing');
            notification.addEventListener('animationend', function handler() {
                notification.removeEventListener('animationend', handler);
                notification.remove();
                if (container.children.length === 0) {
                    container.remove();
                }
            });
        }

        // Автоматическое удаление через 3 секунды
        removeTimer = setTimeout(removeNotification, 3000);

        // Наведение мыши
        notification.addEventListener('mouseenter', () => {
            if (removeTimer) clearTimeout(removeTimer);
        });
        notification.addEventListener('mouseleave', () => {
            if (!isRemoving) {
                removeTimer = setTimeout(removeNotification, 2000);
            }
        });

        // Клик по крестику
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeNotification();
        });
    };
})();