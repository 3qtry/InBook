document.addEventListener('DOMContentLoaded', function() {
    // Обработчик кликов по кнопкам wishlist-button
    document.addEventListener('click', function(e) {
        // Ищем ближайшую кнопку с классом .wishlist-button
        const wishlistBtn = e.target.closest('.wishlist-button');
        if (!wishlistBtn) return;

        // Находим иконку внутри кнопки
        const icon = wishlistBtn.querySelector('i');
        if (!icon) return;

        // Переключаем класс active у иконки и у кнопки
        icon.classList.toggle('active');
        wishlistBtn.classList.toggle('active');
    });
});