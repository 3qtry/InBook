(function() {
    'use strict';

    // Предыдущая вкладка для возврата со страницы карточки
    let previousTab = 'home';

    function initCardHandlers() {
        // Обработчик кликов по кнопкам «В избранное» (.wishlist-button) с сохранением в localStorage
        document.addEventListener('click', (e) => {
            const wishlistBtn = e.target.closest('.wishlist-button');
            if (!wishlistBtn) return;

            e.preventDefault();
            e.stopPropagation();

            const card = wishlistBtn.closest('.card');
            const icon = wishlistBtn.querySelector('i');
            const cardId = card ? card.dataset.cardId : '';
            const cardTab = card ? card.dataset.cardTab : '';

            if (cardId && window.__cardManager && typeof window.__cardManager.toggleFavorite === 'function') {
                const isFav = window.__cardManager.toggleFavorite(cardTab, cardId);
                wishlistBtn.classList.toggle('active', isFav);
                if (icon) icon.classList.toggle('active', isFav);

                // Если мы на главной странице, обновляем дашборд, чтобы список избранного сразу обновился
                const activeMenuItem = document.querySelector('.menu-item.active');
                if (activeMenuItem && activeMenuItem.dataset.tab === 'home' && window.AppUtils) {
                    window.AppUtils.renderHomeDashboard();
                }
            } else {
                wishlistBtn.classList.toggle('active');
                if (icon) icon.classList.toggle('active');
            }
        });

        // Обработчик кликов по самим карточкам (открытие страницы карточки)
        document.addEventListener('click', (e) => {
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

            const title = card.querySelector('.course-title');
            if (!title) return;

            const cardTitle = title.textContent.trim();
            const cardId = card.dataset.cardId || '';

            openCardPage(cardTitle, cardId);
        });

        // Обработчик кнопки «Назад» на странице карточки
        document.addEventListener('click', (e) => {
            const backBtn = e.target.closest('#mcBackBtn');
            if (!backBtn) return;

            e.preventDefault();
            closeCardPage();
        });
    }

    function openCardPage(title) {
        const activeTab = document.querySelector('.menu-item.active');
        if (activeTab) {
            previousTab = activeTab.dataset.tab;
        }

        const contentArea = document.getElementById('contentArea');
        if (!contentArea) return;

        fetch('forms/mini-card/content_mc.html')
            .then(response => response.text())
            .then(html => {
                contentArea.innerHTML = html;

                const titleElement = document.getElementById('mcContentTitle');
                if (titleElement) {
                    titleElement.textContent = title;
                }

                loadCodeEditor();
            })
            .catch(err => {
                console.error('Ошибка загрузки страницы карточки:', err);
                window.showNotification('Не удалось открыть карточку', 'error');
            });
    }

    function loadCodeEditor() {
        const placeholder = document.getElementById('codeEditorPlaceholder');
        if (!placeholder) return;

        fetch('forms/mini-card/code_editor_form.html')
            .then(response => response.text())
            .then(html => {
                placeholder.innerHTML = html;
                if (window.initCodeEditor) {
                    window.initCodeEditor();
                }
            })
            .catch(err => console.error('Ошибка загрузки редактора кода:', err));
    }

    function closeCardPage() {
        window.switchTab(previousTab);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCardHandlers);
    } else {
        initCardHandlers();
    }
})();
