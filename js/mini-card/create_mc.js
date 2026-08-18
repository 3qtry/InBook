(function() {
    let cardsByTab = { textbook: [], practice: [], tests: [] };
    let activeTab = 'home';
    let currentTags = [];
    let dataLoaded = false;
    let cardTemplate = null;

    function loadCards() {
        if (dataLoaded) return;
        const stored = localStorage.getItem('cardsByTab');
        if (stored) {
            try {
                cardsByTab = JSON.parse(stored);
            } catch(e) {
                cardsByTab = { textbook: [], practice: [], tests: [] };
            }
        }
        dataLoaded = true;
    }

    function saveCards() {
        localStorage.setItem('cardsByTab', JSON.stringify(cardsByTab));
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function loadCardTemplate() {
        if (cardTemplate) return Promise.resolve(cardTemplate);
        return fetch('forms/mini-card/mini_card_form.html')
            .then(res => res.text())
            .then(html => {
                cardTemplate = html;
                return cardTemplate;
            })
            .catch(error => console.error("Error fetching HTML"));
    }

    function renderCard(card) {
        const tagsHtml = (card.tags || []).map(tag =>
            `<span class="tag-pill"><span class="tag-label">${escapeHtml(tag)}</span></span>`
        ).join('');

        return cardTemplate
            .replace(/\${cardId}/g, card.id)
            .replace(/\${courseTitle}/g, escapeHtml(card.courseTitle))
            .replace(/\${authorName}/g, escapeHtml(card.authorName))
            .replace(/\${tags}/g, tagsHtml);
    }

    // Глобальный менеджер карточек
    window.__cardManager = {
        getCardsByTab: function(tabId) {
            return cardsByTab[tabId] || [];
        },
        updateCard: function(tabId, cardId, newData) {
            const cards = cardsByTab[tabId];
            if (!cards) return;
            const index = cards.findIndex(c => c.id === cardId);
            if (index === -1) return;
            // Сохраняем id и другие поля
            cards[index] = { ...newData, id: cardId };
            saveCards();
            if (activeTab === tabId) {
                window.renderCards(tabId);
            }
        },
        deleteCard: function(tabId, cardId) {
            const cards = cardsByTab[tabId];
            if (!cards) return;
            const index = cards.findIndex(c => c.id === cardId);
            if (index === -1) return;
            cards.splice(index, 1);
            saveCards();
            if (activeTab === tabId) {
                window.renderCards(tabId);
            }
        }
    };

    // Глобальная функция рендеринга – определена сразу
    window.renderCards = function(tabId) {
        if (!['textbook', 'practice', 'tests'].includes(tabId)) return;
        loadCards();
        activeTab = tabId;
        const contentArea = document.getElementById('contentArea');
        if (!contentArea) return;

        const titles = { textbook: 'Учебник', practice: 'Практика', tests: 'Тесты' };
        let html = `<h1>${titles[tabId]}</h1>`;
        html += `<div class="cards-grid">`;

        const cards = cardsByTab[tabId] || [];
        cards.forEach(card => {
            html += renderCard(card);
        });

        // Кнопка-карточка добавления
        html += `<button class="add-card-button" data-tab="${tabId}" aria-label="Добавить карточку">
                    <i class="ci-Add_Plus_Circle"></i>
                </button>`;
        html += `</div>`;
        contentArea.innerHTML = html;
    };

    // Модальное окно и формы
    function showModal(id) {
        document.getElementById(id)?.classList.add('active');
    }
    function hideModal(id) {
        document.getElementById(id)?.classList.remove('active');
    }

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
                .catch(error => console.error("Error fetching HTML"))
        } else {
            const form = modalContent.querySelector('.create-card-form');
            if (form) {
                form.querySelectorAll('input').forEach(inp => inp.value = '');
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
        const tagsList = document.getElementById('tagsList');
        const tagCounter = document.getElementById('tagCounter');

        if (addTagBtn && tagInput) {
            addTagBtn.addEventListener('click', function() {
                const text = tagInput.value.trim();
                if (text === '') return;
                if (currentTags.length >= 5) {
                    alert('Максимум 5 тегов');
                    return;
                }
                currentTags.push(text);
                tagInput.value = '';
                updateTagsUI();
            });
            tagInput.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addTagBtn.click();
                }
            });
        }

        const createBtn = document.getElementById('createCardBtn');
        if (createBtn) {
            createBtn.addEventListener('click', function() {
                const courseTitle = document.getElementById('courseTitle').value.trim();
                const authorName = document.getElementById('authorName').value.trim();
                if (courseTitle === '' || authorName === '') {
                    alert('Заполните название курса и имя автора');
                    return;
                }
                if (currentTags.length === 0) {
                    alert('Добавьте хотя бы один тег');
                    return;
                }
                const tab = modalContent.dataset.tab || 'textbook';
                createCard(tab, { courseTitle, authorName, tags: currentTags.slice() });
            });
        }

        const closeBtn = document.getElementById('createCardModalClose');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => hideModal('createCardModal'));
        }
        const overlay = document.getElementById('createCardModal');
        if (overlay) {
            overlay.addEventListener('click', function(e) {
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
            chip.innerHTML = `${escapeHtml(tag)} <button class="remove-tag" data-index="${index}">&times;</button>`;
            tagsList.appendChild(chip);
        });
        tagsList.querySelectorAll('.remove-tag').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.dataset.index);
                if (!isNaN(idx)) {
                    currentTags.splice(idx, 1);
                    updateTagsUI();
                }
            });
        });
        if (tagCounter) tagCounter.textContent = `${currentTags.length} / 5`;
    }
    // Модицифируем функцию создания карточки (генерируем уникальный ID)
    function createCard(tabId, data) {
        if (!cardsByTab[tabId]) cardsByTab[tabId] = [];
        const newCard = {
            id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
            ...data
        };
        cardsByTab[tabId].push(newCard);
        saveCards();
        hideModal('createCardModal');
        if (activeTab === tabId) {
            window.renderCards(tabId);
        }
        if (window.showNotification) {
            window.showNotification('Карточка создана!', 'success');
        }
    }

    // Инициализация обработчиков (после загрузки DOM)
    document.addEventListener('DOMContentLoaded', function() {
        // Загружаем шаблон карточки заранее
        loadCardTemplate();

        document.addEventListener('click', function(e) {
            const addBtn = e.target.closest('.add-card-button');
            if (addBtn) {
                e.preventDefault();
                const tab = addBtn.dataset.tab;
                if (tab) openCreateModal(tab);
            }
        });

        // Если активна одна из трёх вкладок – сразу показать карточки
        const activeMenuItem = document.querySelector('.menu-item.active');
        if (activeMenuItem) {
            const tab = activeMenuItem.dataset.tab;
            if (tab && ['textbook', 'practice', 'tests'].includes(tab)) {
                window.renderCards(tab);
            }
        }
    });
})();