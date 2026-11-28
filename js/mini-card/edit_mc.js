(function() {
    'use strict';

    const escapeHtml = (text) => window.AppUtils.escapeHtml(text);
    const showModal = (id) => window.AppUtils.showModal(id);
    const hideModal = (id) => window.AppUtils.hideModal(id);

    // Текущие данные для редактирования
    let editingCardId = null;
    let editingTab = null;
    let editTags = [];
    let originalData = null;

    function getCardManager() {
        return window.__cardManager;
    }

    // Открытие модалки редактирования
    function openEditModal(cardId, tabId) {
        const cardManager = getCardManager();
        if (!cardManager) return;

        const cards = cardManager.getCardsByTab(tabId);
        const card = cards.find(c => c.id === cardId);
        if (!card) return;

        editingCardId = cardId;
        editingTab = tabId;
        originalData = JSON.parse(JSON.stringify(card));
        editTags = Array.isArray(card.tags) ? [...card.tags] : [];

        const modalContent = document.getElementById('editCardModalContent');
        if (!modalContent) return;

        if (!modalContent.dataset.loaded) {
            fetch('forms/mini-card/edit_mc_form.html')
                .then(res => res.text())
                .then(html => {
                    modalContent.innerHTML = html;
                    modalContent.dataset.loaded = 'true';
                    fillEditForm(card);
                    initEditFormHandlers();
                    showModal('editCardModal');
                })
                .catch(err => console.error('Ошибка загрузки формы редактирования:', err));
        } else {
            fillEditForm(card);
            showModal('editCardModal');
        }
    }

    function fillEditForm(card) {
        const titleInput = document.getElementById('editCourseTitle');
        const authorInput = document.getElementById('editAuthorName');
        if (titleInput) titleInput.value = card.courseTitle;
        if (authorInput) authorInput.value = card.authorName;
        updateEditTagsUI();
        checkChanges();
    }

    function initEditFormHandlers() {
        const modalContent = document.getElementById('editCardModalContent');
        if (!modalContent) return;

        const addTagBtn = document.getElementById('editAddTagBtn');
        const tagInput = document.getElementById('editTagInput');
        const tagsList = document.getElementById('editTagsList');

        if (addTagBtn && tagInput) {
            addTagBtn.addEventListener('click', () => {
                const text = tagInput.value.trim();
                if (text === '') return;
                if (editTags.length >= 5) {
                    window.showNotification('Можно добавить максимум 5 тегов.', 'error');
                    return;
                }
                editTags.push(text);
                tagInput.value = '';
                updateEditTagsUI();
                checkChanges();
            });

            tagInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addTagBtn.click();
                }
            });
        }

        const titleInput = document.getElementById('editCourseTitle');
        const authorInput = document.getElementById('editAuthorName');
        if (titleInput) titleInput.addEventListener('input', checkChanges);
        if (authorInput) authorInput.addEventListener('input', checkChanges);

        const saveBtn = document.getElementById('saveCardBtn');
        if (saveBtn) {
            saveBtn.addEventListener('click', saveCardChanges);
        }

        const cancelBtn = modalContent.querySelector('#cancelEditBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => hideModal('editCardModal'));
        }

        const closeBtn = document.getElementById('editCardModalClose');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => hideModal('editCardModal'));
        }

        const overlay = document.getElementById('editCardModal');
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) hideModal('editCardModal');
            });
        }

        if (tagsList) {
            tagsList.addEventListener('click', (e) => {
                const removeBtn = e.target.closest('.remove-tag');
                if (removeBtn) {
                    const idx = parseInt(removeBtn.dataset.index, 10);
                    if (!Number.isNaN(idx)) {
                        editTags.splice(idx, 1);
                        updateEditTagsUI();
                        checkChanges();
                    }
                }
            });
        }
    }

    function updateEditTagsUI() {
        const tagsList = document.getElementById('editTagsList');
        const tagCounter = document.getElementById('editTagCounter');
        if (!tagsList) return;

        tagsList.innerHTML = '';
        editTags.forEach((tag, index) => {
            const chip = document.createElement('span');
            chip.className = 'tag-chip';
            chip.innerHTML = `${escapeHtml(tag)} <button type="button" class="remove-tag" data-index="${index}" aria-label="Удалить тег">&times;</button>`;
            tagsList.appendChild(chip);
        });

        if (tagCounter) {
            tagCounter.textContent = `${editTags.length} / 5`;
        }
    }

    function checkChanges() {
        if (!originalData) return;
        const courseTitle = document.getElementById('editCourseTitle')?.value.trim() || '';
        const authorName = document.getElementById('editAuthorName')?.value.trim() || '';

        const hasChanges = courseTitle !== originalData.courseTitle ||
            authorName !== originalData.authorName ||
            JSON.stringify(editTags) !== JSON.stringify(originalData.tags);

        const saveBtn = document.getElementById('saveCardBtn');
        if (saveBtn) {
            saveBtn.disabled = !hasChanges;
        }
    }

    function saveCardChanges() {
        const cardManager = getCardManager();
        if (!cardManager) return;

        const courseTitle = document.getElementById('editCourseTitle').value.trim();
        const authorName = document.getElementById('editAuthorName').value.trim();

        if (courseTitle === '' || authorName === '') {
            window.showNotification('Заполните название курса и имя автора.', 'error');
            return;
        }
        if (editTags.length === 0) {
            window.showNotification('Добавьте хотя бы один тег.', 'error');
            return;
        }

        const updatedData = {
            id: editingCardId,
            courseTitle,
            authorName,
            tags: editTags.slice()
        };

        cardManager.updateCard(editingTab, editingCardId, updatedData);
        hideModal('editCardModal');
        if (window.showNotification) {
            window.showNotification('Карточка обновлена!', 'success');
        }
    }

    // Открытие модалки удаления
    function openDeleteModal(cardId, tabId) {
        const modalContent = document.getElementById('deleteCardModalContent');
        if (!modalContent) return;

        if (!modalContent.dataset.loaded) {
            fetch('forms/mini-card/delete_mc_form.html')
                .then(res => res.text())
                .then(html => {
                    modalContent.innerHTML = html;
                    modalContent.dataset.loaded = 'true';
                    modalContent.dataset.cardId = cardId;
                    modalContent.dataset.tab = tabId;
                    initDeleteHandlers();
                    showModal('deleteCardModal');
                })
                .catch(err => console.error('Ошибка загрузки формы удаления:', err));
        } else {
            modalContent.dataset.cardId = cardId;
            modalContent.dataset.tab = tabId;
            showModal('deleteCardModal');
        }
    }

    function initDeleteHandlers() {
        const modalContent = document.getElementById('deleteCardModalContent');
        if (!modalContent) return;

        const deleteBtn = document.getElementById('confirmDeleteBtn');
        const cancelBtn = document.getElementById('cancelDeleteBtn');

        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                const cardManager = getCardManager();
                const cardId = modalContent.dataset.cardId;
                const tab = modalContent.dataset.tab;
                if (cardManager && cardId && tab) {
                    cardManager.deleteCard(tab, cardId);
                    hideModal('deleteCardModal');
                    if (window.showNotification) {
                        window.showNotification('Карточка удалена.', 'error');
                    }
                }
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                hideModal('deleteCardModal');
            });
        }
    }

    // Определяем раздел карточки (либо из data-card-tab, либо из активной вкладки меню)
    function resolveCardTab(cardElement) {
        if (cardElement && cardElement.dataset.cardTab) {
            return cardElement.dataset.cardTab;
        }
        const activeMenuItem = document.querySelector('.menu-item.active');
        if (activeMenuItem) {
            const tab = activeMenuItem.dataset.tab;
            if (['textbook', 'practice', 'tests'].includes(tab)) {
                return tab;
            }
        }
        return null;
    }

    document.addEventListener('DOMContentLoaded', () => {
        document.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.edit-button');
            if (editBtn) {
                e.preventDefault();
                const card = editBtn.closest('.card');
                if (card) {
                    const cardId = card.dataset.cardId;
                    const tab = resolveCardTab(card);
                    if (cardId && tab) {
                        openEditModal(cardId, tab);
                    }
                }
                return;
            }

            const deleteBtn = e.target.closest('.delete-button');
            if (deleteBtn) {
                e.preventDefault();
                const card = deleteBtn.closest('.card');
                if (card) {
                    const cardId = card.dataset.cardId;
                    const tab = resolveCardTab(card);
                    if (cardId && tab) {
                        openDeleteModal(cardId, tab);
                    }
                }
            }
        });
    });

    window.__editCard = {
        openEditModal,
        openDeleteModal
    };
})();
