(function() {
    'use strict';

    const CARDS_STORAGE_KEY = 'cardsByTab';
    const TAB_LIST = ['textbook', 'practice', 'tests'];

    let cardsByTab = { textbook: [], practice: [], tests: [] };
    let activeTab = 'home';
    let currentTags = [];
    let dataLoaded = false;
    let cardTemplate = null;

    const escapeHtml = (text) => window.AppUtils.escapeHtml(text);
    const showModal = (id) => window.AppUtils.showModal(id);
    const hideModal = (id) => window.AppUtils.hideModal(id);

    function loadCards() {
        if (dataLoaded) return;
        const stored = localStorage.getItem(CARDS_STORAGE_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                cardsByTab = {
                    textbook: Array.isArray(parsed.textbook) ? parsed.textbook : [],
                    practice: Array.isArray(parsed.practice) ? parsed.practice : [],
                    tests: Array.isArray(parsed.tests) ? parsed.tests : []
                };
            } catch (e) {
                cardsByTab = { textbook: [], practice: [], tests: [] };
            }
        }
        dataLoaded = true;
    }

    function saveCards() {
        localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(cardsByTab));
    }

    function getFallbackTemplate() {
        return `
            <div class="card" data-card-id="\${cardId}" data-card-tab="\${cardTab}">
                <div class="card-header">
                    <div class="title-author-group">
                        <div class="course-title">\${courseTitle}</div>
                        <div class="author-name">\${authorName}</div>
                    </div>
                    <div class="card-actions">
                        <button type="button" class="wishlist-button \${favoriteClass}" aria-label="Добавить в избранное">
                            <i class="ci-Heart_01 \${favoriteClass}"></i>
                        </button>
                        <button type="button" class="edit-button" aria-label="Редактировать карточку">
                            <i class="ci-Edit_Pencil_01"></i>
                        </button>
                        <button type="button" class="delete-button" aria-label="Удалить карточку">
                            <i class="ci-Trash_Full"></i>
                        </button>
                    </div>
                </div>
                <div class="metadata-row">
                    <div class="rating-group">
                        <i class="ci-Star star-icon"></i>
                        <span class="rating-value">4.8</span>
                        <span class="rating-count">(120)</span>
                    </div>
                    <span class="divider-dot"></span>
                    <span class="duration">2 ч 30 мин</span>
                </div>
                <div class="card-divider"></div>
                <div class="tags-container">\${tags}</div>
            </div>
        `;
    }

    function loadCardTemplate() {
        if (cardTemplate) return Promise.resolve(cardTemplate);
        return fetch('forms/mini-card/mini_card_form.html')
            .then(res => {
                if (!res.ok) throw new Error('Не удалось загрузить шаблон карточки');
                return res.text();
            })
            .then(html => {
                cardTemplate = html;
                return cardTemplate;
            })
            .catch(error => {
                console.warn('Используется встроенный шаблон карточки:', error);
                cardTemplate = getFallbackTemplate();
                return cardTemplate;
            });
    }

    function renderCardHtml(card, tabId = '') {
        const template = cardTemplate || getFallbackTemplate();
        const tagsHtml = (card.tags || []).map(tag =>
            `<span class="tag-pill"><span class="tag-label">${escapeHtml(tag)}</span></span>`
        ).join('');
        const favoriteClass = card.isFavorite ? 'active' : '';

        return template
            .replace(/\$\{cardId\}/g, escapeHtml(card.id))
            .replace(/\$\{cardTab\}/g, escapeHtml(tabId))
            .replace(/\$\{favoriteClass\}/g, favoriteClass)
            .replace(/\$\{courseTitle\}/g, escapeHtml(card.courseTitle))
            .replace(/\$\{authorName\}/g, escapeHtml(card.authorName))
            .replace(/\$\{tags\}/g, tagsHtml);
    }

    function findCardLocation(cardId, preferredTab) {
        loadCards();
        if (preferredTab && cardsByTab[preferredTab]) {
            const idx = cardsByTab[preferredTab].findIndex(c => c.id === cardId);
            if (idx !== -1) return { tab: preferredTab, index: idx };
        }
        for (const tab of TAB_LIST) {
            const idx = (cardsByTab[tab] || []).findIndex(c => c.id === cardId);
            if (idx !== -1) return { tab, index: idx };
        }
        return null;
    }

    // Глобальный менеджер карточек
    window.__cardManager = {
        getCardsByTab(tabId) {
            loadCards();
            return cardsByTab[tabId] || [];
        },
        getFavoriteCards() {
            loadCards();
            const result = [];
            TAB_LIST.forEach(tab => {
                (cardsByTab[tab] || []).forEach(card => {
                    if (card.isFavorite) {
                        result.push({ card, tab });
                    }
                });
            });
            return result;
        },
        toggleFavorite(tabId, cardId) {
            const loc = findCardLocation(cardId, tabId);
            if (!loc) return false;
            const card = cardsByTab[loc.tab][loc.index];
            card.isFavorite = !card.isFavorite;
            saveCards();
            return Boolean(card.isFavorite);
        },
        updateCard(tabId, cardId, newData) {
            const loc = findCardLocation(cardId, tabId);
            if (!loc) return;
            const existing = cardsByTab[loc.tab][loc.index];
            cardsByTab[loc.tab][loc.index] = {
                ...existing,
                ...newData,
                id: cardId
            };
            saveCards();
            this.refreshCurrentView(loc.tab);
        },
        deleteCard(tabId, cardId) {
            const loc = findCardLocation(cardId, tabId);
            if (!loc) return;
            cardsByTab[loc.tab].splice(loc.index, 1);
            saveCards();
            this.refreshCurrentView(loc.tab);
        },
        refreshCurrentView(changedTab) {
            const activeMenuItem = document.querySelector('.menu-item.active');
            const currentMenuTab = activeMenuItem ? activeMenuItem.dataset.tab : activeTab;
            if (currentMenuTab === changedTab) {
                window.renderCards(changedTab);
            } else if (currentMenuTab === 'home' && window.AppUtils) {
                window.AppUtils.renderHomeDashboard();
            }
        },
        renderCardHtml
    };

    // Глобальная функция рендеринга карточек раздела
    window.renderCards = function(tabId) {
        if (!TAB_LIST.includes(tabId)) return;
        loadCards();
        activeTab = tabId;

        const contentArea = document.getElementById('contentArea');
        if (!contentArea) return;

        const titles = {
            textbook: 'Учебник',
            practice: 'Практика',
            tests: 'Тесты'
        };
        const subtitles = {
            textbook: 'Теоретические курсы, конспекты и учебные модули.',
            practice: 'Практические задания с запуском Python-кода в браузере.',
            tests: 'Проверочные тесты для оценки знаний.'
        };

        loadCardTemplate().then(() => {
            let html = `
                <div class="section-page-header">
                    <div>
                        <h1>${titles[tabId]}</h1>
                        <p class="section-page-subtitle">${subtitles[tabId]}</p>
                    </div>
                </div>
                <div class="cards-grid">
            `;

            const cards = cardsByTab[tabId] || [];
            cards.forEach(card => {
                html += renderCardHtml(card, tabId);
            });

            html += `
                    <button type="button" class="add-card-button" data-tab="${tabId}" aria-label="Добавить карточку">
                        <i class="ci-Add_Plus_Circle"></i>
                        <span class="add-card-label">Добавить карточку</span>
                    </button>
                </div>
            `;
            contentArea.innerHTML = html;
        });
    };

    function openCreateModal(tabId) {
        const modalContent = document.getElementById('createCardModalContent');
        if (!modalContent) return;

        if (!modalContent.dataset.loaded) {
            fetch('forms/mini-card/create_mc_form.html')
                .then(res => res.text())
                .then(html => {
                    modalContent.innerHTML = html;
                    modalContent.dataset.loaded = 'true';
                    initFormHandlers();
                    showModal('createCardModal');
                })
                .catch(error => console.error('Ошибка загрузки create_mc_form.html:', error));
        } else {
            const form = modalContent.querySelector('.create-card-form');
            if (form) {
                form.querySelectorAll('input').forEach(inp => {
                    inp.value = '';
                });
                currentTags = [];
                updateTagsUI();
            }
            showModal('createCardModal');
        }
        modalContent.dataset.tab = tabId;
    }

    function initFormHandlers() {
        const modalContent = document.getElementById('createCardModalContent');
        if (!modalContent) return;

        const addTagBtn = document.getElementById('addTagBtn');
        const tagInput = document.getElementById('tagInput');

        if (addTagBtn && tagInput) {
            addTagBtn.addEventListener('click', () => {
                const text = tagInput.value.trim();
                if (text === '') return;
                if (currentTags.length >= 5) {
                    window.showNotification('Можно добавить максимум 5 тегов.', 'error');
                    return;
                }
                currentTags.push(text);
                tagInput.value = '';
                updateTagsUI();
            });

            tagInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addTagBtn.click();
                }
            });
        }

        const createBtn = document.getElementById('createCardBtn');
        if (createBtn) {
            createBtn.addEventListener('click', () => {
                const courseTitle = document.getElementById('courseTitle').value.trim();
                const authorName = document.getElementById('authorName').value.trim();

                if (courseTitle === '' || authorName === '') {
                    window.showNotification('Заполните название курса и имя автора.', 'error');
                    return;
                }
                if (currentTags.length === 0) {
                    window.showNotification('Добавьте хотя бы один тег.', 'error');
                    return;
                }

                const tab = modalContent.dataset.tab || 'textbook';
                createCard(tab, {
                    courseTitle,
                    authorName,
                    tags: currentTags.slice(),
                    isFavorite: false
                });
            });
        }

        const closeBtn = document.getElementById('createCardModalClose');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => hideModal('createCardModal'));
        }
        const overlay = document.getElementById('createCardModal');
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) hideModal('createCardModal');
            });
        }
    }

    function updateTagsUI() {
        const tagsList = document.getElementById('tagsList');
        const tagCounter = document.getElementById('tagCounter');
        if (!tagsList) return;

        tagsList.innerHTML = '';
        currentTags.forEach((tag, index) => {
            const chip = document.createElement('span');
            chip.className = 'tag-chip';
            chip.innerHTML = `${escapeHtml(tag)} <button type="button" class="remove-tag" data-index="${index}" aria-label="Удалить тег">&times;</button>`;
            tagsList.appendChild(chip);
        });

        tagsList.querySelectorAll('.remove-tag').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.dataset.index, 10);
                if (!Number.isNaN(idx)) {
                    currentTags.splice(idx, 1);
                    updateTagsUI();
                }
            });
        });

        if (tagCounter) {
            tagCounter.textContent = `${currentTags.length} / 5`;
        }
    }

    function createCard(tabId, data) {
        if (!cardsByTab[tabId]) cardsByTab[tabId] = [];
        const newCard = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
            ...data
        };
        cardsByTab[tabId].push(newCard);
        saveCards();
        hideModal('createCardModal');

        if (activeTab === tabId) {
            window.renderCards(tabId);
        }
        if (window.showNotification) {
            window.showNotification('Карточка успешно создана!', 'success');
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        loadCards();
        loadCardTemplate();

        document.addEventListener('click', (e) => {
            const addBtn = e.target.closest('.add-card-button');
            if (addBtn) {
                e.preventDefault();
                const tab = addBtn.dataset.tab;
                if (tab) openCreateModal(tab);
            }
        });
    });
})();
