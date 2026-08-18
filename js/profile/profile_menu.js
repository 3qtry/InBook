document.addEventListener('DOMContentLoaded', () => {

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

        // Заполнение данных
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
        fillProfileData();

        // Переключение вкладок
        function switchProfileTab(tabId) {
            menuItems.forEach(item => item.classList.remove('active'));
            const activeItem = Array.from(menuItems).find(item => item.dataset.tab === tabId);
            if (activeItem) activeItem.classList.add('active');

            Object.values(tabs).forEach(tab => tab.style.display = 'none');
            if (tabs[tabId]) tabs[tabId].style.display = 'block';

            if (tabId === 'profile') {
                fillProfileData();
                if (isEditing) cancelEditMode();
            }
        }

        menuItems.forEach(item => {
            item.addEventListener('click', () => {
                switchProfileTab(item.dataset.tab);
            });
        });

        // Режим редактирования
        function enterEditMode() {
            isEditing = true;
            // Скрываем спаны, показываем инпуты
            displayLogin.style.display = 'none';
            displayEmail.style.display = 'none';
            editLogin.style.display = 'block';
            editEmail.style.display = 'block';
            // Показываем блок с паролями
            passwordBlock.style.display = 'block';
            // Меняем кнопки
            editBtn.style.display = 'none';
            saveBtn.style.display = 'inline-block';
            cancelBtn.style.display = 'inline-block';
            logoutBtn.style.display = 'none';   // Скрываем кнопку "Выйти"
        }

        function cancelEditMode() {
            isEditing = false;
            // Возвращаем отображение
            displayLogin.style.display = 'inline';
            displayEmail.style.display = 'inline';
            editLogin.style.display = 'none';
            editEmail.style.display = 'none';
            passwordBlock.style.display = 'none';
            // Восстанавливаем кнопки
            editBtn.style.display = 'inline-block';
            saveBtn.style.display = 'none';
            cancelBtn.style.display = 'none';
            logoutBtn.style.display = 'inline-block'; // Показываем "Выйти"
            // Сбрасываем поля паролей и данные из памяти
            fillProfileData();
        }

        // Сохранение изменений
        function saveProfileChanges() {
            const newLogin = editLogin.value.trim();
            const newEmail = editEmail.value.trim();
            const oldPassword = editOldPassword.value;
            const newPassword = editNewPassword.value;
            const confirmPassword = editNewPasswordConfirm.value;

            // Проверка обязательных полей
            if (!newLogin || !newEmail) {
                showNotification('Логин и Email обязательны для заполнения.', 'error');
                return;
            }

            const currentData = window.__profile.getUserData();
            if (!currentData) return;

            // Проверка пароля, если что-то заполнено
            const isChangingPassword = oldPassword || newPassword || confirmPassword;

            if (isChangingPassword) {
                if (!oldPassword || !newPassword || !confirmPassword) {
                    showNotification('Для смены пароля заполните все поля!', 'error');
                    return;
                }
                if (oldPassword !== currentData.password) {
                    showNotification('Неверный старый пароль!', 'error');
                    return;
                }
                if (newPassword === oldPassword) {
                    showNotification('Новый пароль совпадает со старым!', 'error');
                    return;
                }
                if (newPassword !== confirmPassword) {
                    showNotification('Новый пароль и подтверждение не совпадают!', 'error');
                    return;
                }
            }

            // Подготавливаем обновления
            const updates = {
                login: newLogin,
                email: newEmail
            };
            if (isChangingPassword && newPassword) {
                updates.password = newPassword;
            }

            window.__profile.updateUserData(updates);
            // Выходим из режима редактирования (с сохранением)
            cancelEditMode();
            fillProfileData();
            // Уведомление
            showNotification('Данные профиля обновлены!', 'success');
        }

        // Обработчики
        editBtn.addEventListener('click', enterEditMode);
        saveBtn.addEventListener('click', saveProfileChanges);
        cancelBtn.addEventListener('click', cancelEditMode); // Отмена без сохранения

        // Кнопка "Выйти"
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                window.__profile.logout();
            });
        }

        // Инициализация: открываем вкладку "Профиль"
        switchProfileTab('profile');
    }
});