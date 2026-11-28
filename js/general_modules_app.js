(function() {
    'use strict';

    /**
     * Экранирование HTML-символов для безопасной подстановки в шаблон
     * @param {string} text
     * @returns {string}
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text == null ? '' : String(text);
        return div.innerHTML;
    }

    /**
     * Открытие модального окна по ID
     * @param {string} id
     */
    function showModal(id) {
        const modal = document.getElementById(id);
        if (modal) {
            modal.classList.add('active');
        }
    }

    /**
     * Закрытие модального окна по ID
     * @param {string} id
     */
    function hideModal(id) {
        const modal = document.getElementById(id);
        if (modal) {
            modal.classList.remove('active');
        }
    }

    /**
     * Склонение числительных для карточек
     * @param {number} count
     * @returns {string}
     */
    function formatCardsCount(count) {
        const n = Math.abs(count) % 100;
        const n1 = n % 10;
        if (n > 10 && n < 20) return `${count} материалов`;
        if (n1 > 1 && n1 < 5) return `${count} материала`;
        if (n1 === 1) return `${count} материал`;
        return `${count} материалов`;
    }

    // Демо-сниппеты для интерактивного мини-терминала на главной странице
    const HERO_DEMO_SNIPPETS = [
        {
            id: 'welcome',
            label: 'hello.py',
            code: [
                '# Интерактивная среда InfBook',
                'skills = ["Python", "Алгоритмы", "Архитектура"]',
                'for i, skill in enumerate(skills, 1):',
                '    print(f"[{i}] Изучаем: {skill} -> Готово!")'
            ].join('\n'),
            output: '[1] Изучаем: Python -> Готово!\n[2] Изучаем: Алгоритмы -> Готово!\n[3] Изучаем: Архитектура -> Готово!'
        },
        {
            id: 'algo',
            label: 'fibonacci.py',
            code: [
                '# Быстрый расчёт чисел Фибоначчи',
                'def fib(n):',
                '    a, b = 0, 1',
                '    for _ in range(n): a, b = b, a + b',
                '    return a',
                'print("F(10) =", fib(10))'
            ].join('\n'),
            output: 'F(10) = 55  # Выполнено за 0.001с в браузере!'
        },
        {
            id: 'quiz',
            label: 'progress.py',
            code: [
                '# Твой трекер прогресса',
                'level = {"theory": 100, "practice": 95}',
                'avg = sum(level.values()) / len(level)',
                'print(f"Рейтинг готовности: {avg}%")'
            ].join('\n'),
            output: 'Рейтинг готовности: 97.5% — Отличный результат!'
        }
    ];

    let activeSnippetIndex = 0;
    let typingTimer = null;

    /**
     * Инициализация интерактива на главной странице (демо-терминал)
     */
    function initHomeInteractive() {
        const codePre = document.getElementById('heroDemoCode');
        const outputPre = document.getElementById('heroDemoOutput');
        const runDemoBtn = document.getElementById('heroRunDemoBtn');
        const tabBtns = document.querySelectorAll('[data-demo-index]');

        function renderSnippet(index, animateOutput = true) {
            const snippet = HERO_DEMO_SNIPPETS[index] || HERO_DEMO_SNIPPETS[0];
            activeSnippetIndex = index;

            tabBtns.forEach(btn => {
                btn.classList.toggle('active', Number(btn.dataset.demoIndex) === index);
            });

            if (codePre) {
                codePre.textContent = snippet.code;
            }

            if (!outputPre) return;
            if (typingTimer) {
                clearInterval(typingTimer);
                typingTimer = null;
            }

            if (!animateOutput) {
                outputPre.textContent = snippet.output;
                return;
            }

            outputPre.textContent = '';
            const fullText = snippet.output;
            let charIdx = 0;
            typingTimer = setInterval(() => {
                charIdx += 2;
                outputPre.textContent = fullText.slice(0, charIdx);
                if (charIdx >= fullText.length) {
                    clearInterval(typingTimer);
                    typingTimer = null;
                }
            }, 18);
        }

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.demoIndex);
                if (!Number.isNaN(idx)) {
                    renderSnippet(idx, true);
                }
            });
        });

        if (runDemoBtn) {
            runDemoBtn.addEventListener('click', () => {
                runDemoBtn.classList.add('is-running');
                renderSnippet(activeSnippetIndex, true);
                setTimeout(() => runDemoBtn.classList.remove('is-running'), 350);
            });
        }

        renderSnippet(activeSnippetIndex, false);
    }

    /**
     * Отрисовка главного экрана (Dashboard)
     */
    function renderHomeDashboard() {
        const contentArea = document.getElementById('contentArea');
        if (!contentArea) return;

        const user = window.__profile && typeof window.__profile.getUserData === 'function'
            ? window.__profile.getUserData()
            : null;
        const greetingName = user && user.login ? `, ${escapeHtml(user.login)}` : '';

        const cardManager = window.__cardManager;
        const textbookCards = cardManager ? cardManager.getCardsByTab('textbook') : [];
        const practiceCards = cardManager ? cardManager.getCardsByTab('practice') : [];
        const testsCards = cardManager ? cardManager.getCardsByTab('tests') : [];
        const allCardsCount = textbookCards.length + practiceCards.length + testsCards.length;
        const favoriteCards = cardManager && typeof cardManager.getFavoriteCards === 'function'
            ? cardManager.getFavoriteCards()
            : [];

        let favoriteSectionHtml = '';
        if (favoriteCards.length > 0 && cardManager && typeof cardManager.renderCardHtml === 'function') {
            const cardsHtml = favoriteCards
                .map(item => cardManager.renderCardHtml(item.card, item.tab))
                .join('');
            favoriteSectionHtml = `<div class="cards-grid">${cardsHtml}</div>`;
        } else {
            favoriteSectionHtml = `
                <div class="empty-state-box">
                    <i class="ci-Heart_01"></i>
                    <p>У вас пока нет избранных материалов. Нажмите на сердечко на любой карточке в разделах «Учебник», «Практика» или «Тесты», чтобы закрепить её на главном экране.</p>
                </div>
            `;
        }

        const snippetTabsHtml = HERO_DEMO_SNIPPETS.map((s, idx) => `
            <button type="button" class="demo-tab-btn ${idx === activeSnippetIndex ? 'active' : ''}" data-demo-index="${idx}">
                ${escapeHtml(s.label)}
            </button>
        `).join('');

        contentArea.innerHTML = `
            <div class="home-dashboard">
                <!-- Приветственный интерактивный Hero-баннер -->
                <div class="hero-banner">
                    <div class="hero-content">
                        <span class="hero-badge"><i class="ci-Terminal"></i> &lt;/&gt; Образовательная среда Python</span>
                        <h1 class="hero-title">
                            Добро пожаловать в <span class="hero-title-accent">InfBook</span>${greetingName}!
                        </h1>
                        <p class="hero-description">
                            Изучай теорию, решай алгоритмические задачи, проходи тесты и запускай Python-код прямо в браузере без установки.
                        </p>
                        <div class="hero-actions">
                            <button type="button" class="btn-primary" data-goto-tab="textbook">
                                <i class="ci-Book"></i>
                                <span>Открыть учебник</span>
                            </button>
                            <button type="button" class="btn-secondary" data-goto-tab="practice">
                                <i class="ci-Play"></i>
                                <span>Перейти к практике</span>
                            </button>
                        </div>
                    </div>

                    <!-- Правая колонка: лаконичный интерактивный мини-терминал -->
                    <div class="hero-visual">
                        <div class="hero-terminal-card">
                            <div class="terminal-window-bar">
                                <div class="terminal-dots" aria-hidden="true">
                                    <span class="dot dot-red"></span>
                                    <span class="dot dot-yellow"></span>
                                    <span class="dot dot-green"></span>
                                </div>
                                <div class="terminal-tabs">
                                    ${snippetTabsHtml}
                                </div>
                                <button type="button" class="terminal-run-btn" id="heroRunDemoBtn" title="Запустить демо-код">
                                    <i class="ci-Play"></i>
                                    <span>Run</span>
                                </button>
                            </div>

                            <div class="terminal-code-area">
                                <pre id="heroDemoCode" class="terminal-code-pre"></pre>
                            </div>

                            <div class="terminal-output-area">
                                <div class="terminal-output-label">
                                    <span>&gt;&gt;&gt; Вывод</span>
                                    <span class="terminal-status-pill">Python 3.11</span>
                                </div>
                                <pre id="heroDemoOutput" class="terminal-output-pre"></pre>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Сводная статистика по материалам -->
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="ci-Layers"></i></div>
                        <div class="stat-info">
                            <span class="stat-value">${allCardsCount}</span>
                            <span class="stat-label">Всего материалов</span>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="ci-Book"></i></div>
                        <div class="stat-info">
                            <span class="stat-value">${textbookCards.length}</span>
                            <span class="stat-label">В учебнике</span>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="ci-Notebook"></i></div>
                        <div class="stat-info">
                            <span class="stat-value">${practiceCards.length}</span>
                            <span class="stat-label">Практических работ</span>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon"><i class="ci-Heart_01"></i></div>
                        <div class="stat-info">
                            <span class="stat-value">${favoriteCards.length}</span>
                            <span class="stat-label">В избранном</span>
                        </div>
                    </div>
                </div>

                <!-- Сильные стороны проекта (Почему InfBook?) -->
                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Сильные стороны InfBook</h2>
                        <span class="section-tag-pill">&lt;features/&gt;</span>
                    </div>
                    <div class="features-showcase-grid">
                        <div class="feature-highlight-card">
                            <div class="feature-card-head">
                                <span class="feature-icon-box"><i class="ci-Terminal"></i></span>
                                <span class="feature-code-tag">Pyodide WASM</span>
                            </div>
                            <h3 class="feature-title">Python-код прямо в браузере</h3>
                            <p class="feature-desc">Встроенный редактор с нумерацией строк и мгновенным выполнением Python 3 в каждой карточке без настройки окружения.</p>
                        </div>

                        <div class="feature-highlight-card">
                            <div class="feature-card-head">
                                <span class="feature-icon-box"><i class="ci-Book"></i></span>
                                <span class="feature-code-tag">3-в-1</span>
                            </div>
                            <h3 class="feature-title">От теории к практике</h3>
                            <p class="feature-desc">Единая система разделов «Учебник», «Практика» и «Тесты» позволяет сразу закреплять прочитанный материал на задачах.</p>
                        </div>

                        <div class="feature-highlight-card">
                            <div class="feature-card-head">
                                <span class="feature-icon-box"><i class="ci-Tag"></i></span>
                                <span class="feature-code-tag">CRUD + Tags</span>
                            </div>
                            <h3 class="feature-title">Конструктор своих карточек</h3>
                            <p class="feature-desc">Создавайте собственные учебные карточки, присваивайте до 5 тематических тегов и формируйте личную подборку в «Избранном».</p>
                        </div>
                    </div>
                </div>

                <!-- Быстрый переход по разделам -->
                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Разделы платформы</h2>
                        <span class="section-tag-pill">&lt;navigation/&gt;</span>
                    </div>
                    <div class="categories-grid">
                        <button type="button" class="category-card" data-goto-tab="textbook">
                            <div class="category-card-top">
                                <span class="category-icon"><i class="ci-Book"></i></span>
                                <span class="category-count-badge">${formatCardsCount(textbookCards.length)}</span>
                            </div>
                            <div>
                                <div class="category-title">Учебник</div>
                                <div class="category-desc">Структурированные теоретические курсы, конспекты и интерактивные примеры кода.</div>
                            </div>
                        </button>

                        <button type="button" class="category-card" data-goto-tab="practice">
                            <div class="category-card-top">
                                <span class="category-icon"><i class="ci-Notebook"></i></span>
                                <span class="category-count-badge">${formatCardsCount(practiceCards.length)}</span>
                            </div>
                            <div>
                                <div class="category-title">Практика</div>
                                <div class="category-desc">Задачи по программированию со встроенным интерпретатором Python (Pyodide).</div>
                            </div>
                        </button>

                        <button type="button" class="category-card" data-goto-tab="tests">
                            <div class="category-card-top">
                                <span class="category-icon"><i class="ci-Chart_Bar_Horizontal_01"></i></span>
                                <span class="category-count-badge">${formatCardsCount(testsCards.length)}</span>
                            </div>
                            <div>
                                <div class="category-title">Тесты</div>
                                <div class="category-desc">Проверочные материалы и тесты для закрепления пройденных тем.</div>
                            </div>
                        </button>

                        <button type="button" class="category-card" data-goto-tab="collections">
                            <div class="category-card-top">
                                <span class="category-icon"><i class="ci-Folders"></i></span>
                                <span class="category-count-badge">Тематическое</span>
                            </div>
                            <div>
                                <div class="category-title">Подборки и Статьи</div>
                                <div class="category-desc">Специальные тематические треки, разборы алгоритмов и полезные обзоры.</div>
                            </div>
                        </button>
                    </div>
                </div>

                <!-- Витрина избранных материалов -->
                <div class="dashboard-section">
                    <div class="dashboard-section-header">
                        <h2 class="dashboard-section-title">Избранные материалы</h2>
                        <span class="section-tag-pill">&lt;favorites/&gt;</span>
                    </div>
                    ${favoriteSectionHtml}
                </div>
            </div>
        `;

        initHomeInteractive();
    }

    /**
     * Глобальная функция переключения вкладок
     * @param {string} tabId
     */
    window.switchTab = function(tabId) {
        const menuItems = document.querySelectorAll('.menu-item');
        const contentArea = document.getElementById('contentArea');
        if (!contentArea) return;

        // Обновляем активный пункт в меню
        menuItems.forEach(item => item.classList.remove('active'));
        const activeItem = Array.from(menuItems).find(item => item.dataset.tab === tabId);
        if (activeItem) {
            activeItem.classList.add('active');
        }

        // Закрываем мобильное бургер-меню при переходе
        if (typeof window.closeMobileNav === 'function') {
            window.closeMobileNav();
        }

        // Главный экран (Dashboard)
        if (tabId === 'home') {
            renderHomeDashboard();
            return;
        }

        // Вкладки с карточками курсов
        if (['textbook', 'practice', 'tests'].includes(tabId)) {
            if (typeof window.renderCards === 'function') {
                window.renderCards(tabId);
            } else {
                contentArea.innerHTML = '<h1>Загрузка...</h1>';
            }
            return;
        }

        // Информационные вкладки
        const tabContent = {
            collections: `
                <div class="section-page-header">
                    <div>
                        <h1>Подборки</h1>
                        <p class="section-page-subtitle">Тематические подборки курсов и материалов по направлениям.</p>
                    </div>
                </div>
                <div class="empty-state-box">
                    <i class="ci-Folders"></i>
                    <p>Раздел тематических подборок готовится к наполнению. В ближайшее время здесь появятся готовые дорожные карты обучения.</p>
                </div>
            `,
            articles: `
                <div class="section-page-header">
                    <div>
                        <h1>Статьи</h1>
                        <p class="section-page-subtitle">Полезные статьи, разборы задач и методические материалы.</p>
                    </div>
                </div>
                <div class="empty-state-box">
                    <i class="ci-File_Document"></i>
                    <p>Раздел статей находится в разработке. Здесь будут публиковаться гайды и разборы алгоритмов.</p>
                </div>
            `
        };

        contentArea.innerHTML = tabContent[tabId] || '<h1>Страница не найдена</h1><p>Извините, такой вкладки не существует.</p>';
    };

    /**
     * Функция показа всплывающих уведомлений
     * @param {string} message
     * @param {'success'|'error'} [type='success']
     */
    window.showNotification = function(message, type = 'success') {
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
        closeBtn.type = 'button';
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

        removeTimer = setTimeout(removeNotification, 3000);

        notification.addEventListener('mouseenter', () => {
            if (removeTimer) clearTimeout(removeTimer);
        });

        notification.addEventListener('mouseleave', () => {
            if (!isRemoving) {
                removeTimer = setTimeout(removeNotification, 2000);
            }
        });

        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeNotification();
        });
    };

    // Делегирование переходов по кнопкам быстрого доступа на главной странице
    document.addEventListener('click', (e) => {
        const gotoBtn = e.target.closest('[data-goto-tab]');
        if (!gotoBtn) return;
        const targetTab = gotoBtn.dataset.gotoTab;
        if (targetTab) {
            e.preventDefault();
            window.switchTab(targetTab);
        }
    });

    // Экспорт общих утилит приложения
    window.AppUtils = {
        escapeHtml,
        showModal,
        hideModal,
        renderHomeDashboard
    };
})();
