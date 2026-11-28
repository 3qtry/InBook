document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    window.initProfileMenu = function(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        fetch('forms/profile_form_menu.html')
            .then(response => {
                if (!response.ok) throw new Error('Не удалось загрузить разметку профиля');
                return response.text();
            })
            .then(html => {
                container.innerHTML = html;
                initProfileHandlers();
            })
            .catch(error => {
                console.error('Ошибка загрузки profile_form_menu.html:', error);
                container.innerHTML = `
                    <div class="profile-error">
                        <p>Не удалось загрузить личный кабинет. Попробуйте обновить страницу.</p>
                    </div>
                `;
            });
    };

    function initProfileHandlers() {
        const userData = window.__profile.getUserData();
        if (!userData) return;

        // Элементы
        const menuItems = document.querySelectorAll('.profile-menu-item');
        const tabs = {
            profile: document.getElementById('profileTab'),
            courses: document.getElementById('coursesTab'),
            achievements: document.getElementById('achievementsTab')
        };

        const displayLogin = document.getElementById('displayLogin');
        const displayEmail = document.getElementById('displayEmail');
        const editLogin = document.getElementById('editLogin');
        const editEmail = document.getElementById('editEmail');
        const editOldPassword = document.getElementById('editOldPassword');
        const editNewPassword = document.getElementById('editNewPassword');
        const editNewPasswordConfirm = document.getElementById('editNewPasswordConfirm');
        const passwordBlock = document.getElementById('passwordEditBlock');

        const editBtn = document.getElementById('editProfileBtn');
        const saveBtn = document.getElementById('saveProfileBtn');
        const cancelBtn = document.getElementById('cancelEditBtn');
        const logoutBtn = document.getElementById('logoutBtn');

        let isEditing = false;

        function fillProfileData() {
            const data = window.__profile.getUserData();
            if (data) {
                displayLogin.textContent = data.login;
                displayEmail.textContent = data.email || 'не указан';
                editLogin.value = data.login;
                editEmail.value = data.email || '';
                editOldPassword.value = '';
                editNewPassword.value = '';
                editNewPasswordConfirm.value = '';
            }
        }

        function renderFavoriteCoursesInProfile() {
            if (!tabs.courses) return;
            const cardManager = window.__cardManager;
            const favorites = cardManager && typeof cardManager.getFavoriteCards === 'function'
                ? cardManager.getFavoriteCards()
                : [];

            if (favorites.length > 0 && cardManager && typeof cardManager.renderCardHtml === 'function') {
                const cardsHtml = favorites
                    .map(item => cardManager.renderCardHtml(item.card, item.tab))
                    .join('');
                tabs.courses.innerHTML = `<div class="cards-grid">${cardsHtml}</div>`;
            } else {
                tabs.courses.innerHTML = `
                    <div class="empty-state-box">
                        <i class="ci-Heart_01"></i>
                        <p>У вас пока нет избранных курсов. Отмечайте карточки сердечком в разделах «Учебник», «Практика» и «Тесты».</p>
                    </div>
                `;
            }
        }

        fillProfileData();

        // Переключение вкладок внутри ЛК через класс .is-hidden
        function switchProfileTab(tabId) {
            menuItems.forEach(item => item.classList.remove('active'));
            const activeItem = Array.from(menuItems).find(item => item.dataset.tab === tabId);
            if (activeItem) activeItem.classList.add('active');

            Object.values(tabs).forEach(tab => {
                if (tab) tab.classList.add('is-hidden');
            });
            if (tabs[tabId]) {
                tabs[tabId].classList.remove('is-hidden');
            }

            if (tabId === 'profile') {
                fillProfileData();
                if (isEditing) cancelEditMode();
            } else if (tabId === 'courses') {
                renderFavoriteCoursesInProfile();
            }
        }

        menuItems.forEach(item => {
            item.addEventListener('click', () => {
                switchProfileTab(item.dataset.tab);
            });
        });

        // Режим редактирования без inline-стилей
        function enterEditMode() {
            isEditing = true;
            displayLogin.classList.add('is-hidden');
            displayEmail.classList.add('is-hidden');
            editLogin.classList.remove('is-hidden');
            editEmail.classList.remove('is-hidden');
            passwordBlock.classList.remove('is-hidden');

            editBtn.classList.add('is-hidden');
            saveBtn.classList.remove('is-hidden');
            cancelBtn.classList.remove('is-hidden');
            logoutBtn.classList.add('is-hidden');
        }

        function cancelEditMode() {
            isEditing = false;
            displayLogin.classList.remove('is-hidden');
            displayEmail.classList.remove('is-hidden');
            editLogin.classList.add('is-hidden');
            editEmail.classList.add('is-hidden');
            passwordBlock.classList.add('is-hidden');

            editBtn.classList.remove('is-hidden');
            saveBtn.classList.add('is-hidden');
            cancelBtn.classList.add('is-hidden');
            logoutBtn.classList.remove('is-hidden');

            fillProfileData();
        }

        function saveProfileChanges() {
            const newLogin = editLogin.value.trim();
            const newEmail = editEmail.value.trim();
            const oldPassword = editOldPassword.value;
            const newPassword = editNewPassword.value;
            const confirmPassword = editNewPasswordConfirm.value;

            if (!newLogin || !newEmail) {
                window.showNotification('Логин и Email обязательны для заполнения.', 'error');
                return;
            }

            const currentData = window.__profile.getUserData();
            if (!currentData) return;

            const isChangingPassword = Boolean(oldPassword || newPassword || confirmPassword);

            if (isChangingPassword) {
                if (!oldPassword || !newPassword || !confirmPassword) {
                    window.showNotification('Для смены пароля заполните все поля!', 'error');
                    return;
                }
                if (oldPassword !== currentData.password) {
                    window.showNotification('Неверный старый пароль!', 'error');
                    return;
                }
                if (newPassword === oldPassword) {
                    window.showNotification('Новый пароль совпадает со старым!', 'error');
                    return;
                }
                if (newPassword !== confirmPassword) {
                    window.showNotification('Новый пароль и подтверждение не совпадают!', 'error');
                    return;
                }
            }

            const updates = {
                login: newLogin,
                email: newEmail
            };
            if (isChangingPassword && newPassword) {
                updates.password = newPassword;
            }

            window.__profile.updateUserData(updates);
            cancelEditMode();
            fillProfileData();
            window.showNotification('Данные профиля обновлены!', 'success');
        }

        editBtn.addEventListener('click', enterEditMode);
        saveBtn.addEventListener('click', saveProfileChanges);
        cancelBtn.addEventListener('click', cancelEditMode);

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                window.__profile.logout();
            });
        }

        switchProfileTab('profile');
    }
});
