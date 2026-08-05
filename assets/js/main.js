document.addEventListener('DOMContentLoaded', function () {
    
    // 1. Инициализация AOS (анимации)
    AOS.init({
        duration: 800,
        easing: 'ease-in-sine',
        once: true
    });

   // 2. Адаптированный ScrollSpy
    const navLinksSpy = document.querySelectorAll('#brand-nav .nav-link');
    
    function navmenuScrollspy() {
        // Определяем точку активации. 
        // window.innerHeight / 3 — это верхняя треть экрана. Самое логичное место.
        const position = window.scrollY + (window.innerHeight / 3); 
        
        // Проверка на самый низ страницы (чтобы подсветить последний пункт "Цвета")
        const isBottom = (window.innerHeight + window.scrollY) >= document.body.offsetHeight - 50;

        navLinksSpy.forEach(link => {
            if (!link.hash) return;
            const section = document.querySelector(link.hash);
            if (!section) return;

            // Если наша "линия считывания" внутри секции
            if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
                navLinksSpy.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            }
        });

        if (isBottom) {
            navLinksSpy.forEach(l => l.classList.remove('active'));
            navLinksSpy[navLinksSpy.length - 1].classList.add('active');
        }
    }

    window.addEventListener('load', navmenuScrollspy);
    document.addEventListener('scroll', navmenuScrollspy);

    // 3. Логика мобильного меню (Бургер)
    const toggle = document.querySelector('.mobile-nav-toggle');
    const nav = document.querySelector('#brand-nav');
    
    // Создаем подложку (overlay) программно, чтобы не мусорить в HTML
    const overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    document.body.appendChild(overlay);

    // Функция переключения меню
    const handleMenu = () => {
        nav.classList.toggle('nav-active');
        toggle.classList.toggle('bx-menu');
        toggle.classList.toggle('bx-x');
        overlay.classList.toggle('active');
        // Блокируем скролл body при открытом меню
        document.body.style.overflow = nav.classList.contains('nav-active') ? 'hidden' : 'auto';
    };

    // Слушатели событий
    if (toggle) {
        toggle.addEventListener('click', handleMenu);
    }
    
    if (overlay) {
        overlay.addEventListener('click', handleMenu);
    }

    // Закрытие меню при клике на ссылку (якорь)
    const navLinks = document.querySelectorAll('#brand-nav .nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (nav.classList.contains('nav-active')) {
                handleMenu();
            }
        });
    });

    // Год в футере
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // Плавный возврат наверх без #hero в URL
    const heroLink = document.querySelector('a[href="#hero"]');
    if (heroLink) {
        heroLink.addEventListener('click', function(e) {
            e.preventDefault(); // Отменяем стандартный переход по якорю
            
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });

            // Очищаем хэш в адресной строке (опционально)
            if (history.pushState) {
                history.pushState("", document.title, window.location.pathname + window.location.search);
            }
        });
    }


    const initCursorTrail = () => {
        const symbols = [
            'а','б','в','г','д','е','ж','з','и','й','к','л','м','н','о',
            'п','р','с','т','у','ф','х','ц','ч','ш','щ','ъ','ы','ь','э','ю','я',
            '*', '&', '/', '?', '>', '%', '#', '@', '!', '$', '~', '0','1','2'
        ];

        let lastPos = { x: 0, y: 0 };
        // Уменьшили порог с 15 до 5, чтобы букв было ОЧЕНЬ много
        const distThreshold = 5; 

        document.addEventListener('mousemove', (e) => {
            // ПРОВЕРКА: ГДЕ МЫШКА?
            // Буквы работают только в #hero и .main-footer
            const isInsideHero = e.target.closest('#hero');
            const isInsideFooter = e.target.closest('.main-footer');
            
            // Если мы НЕ в херо и НЕ в футере — выходим из функции
            if (!isInsideHero && !isInsideFooter) return;

            const dist = Math.hypot(e.clientX - lastPos.x, e.clientY - lastPos.y);
            if (dist < distThreshold) return;
            
            lastPos = { x: e.clientX, y: e.clientY };

            const symbol = document.createElement('span');
            symbol.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            symbol.className = 'cursorpath';
            
            // Рандомный цвет для букв в Hero (белый/золотой), если фон темный
            if (isInsideHero || isInsideFooter) {
                symbol.style.color = 'rgba(255, 255, 255, 0.6)'; // Полупрозрачный белый
            }

            symbol.style.left = `${e.clientX}px`;
            symbol.style.top = `${e.clientY}px`;

            document.body.appendChild(symbol);

            // Разлет чуть меньше, чтобы буквы не улетали слишком далеко
            const offsetX = (Math.random() - 0.5) * 40;
            const offsetY = (Math.random() - 0.5) * 40;

            requestAnimationFrame(() => {
                symbol.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(${Math.random() * 360}deg)`;
                symbol.style.opacity = '0';
            });

            setTimeout(() => {
                symbol.remove();
            }, 800);
        });
    };

    initCursorTrail();
    
});

document.addEventListener('click', function (e) {
    // Ищем, нажат ли элемент с классом copy-trigger или copyable
    const target = e.target.closest('.copy-trigger, .copyable');
    
    if (target) {
        e.stopPropagation();
        const hex = target.getAttribute('data-hex');
        
        if (!hex) return;

        navigator.clipboard.writeText(hex).then(() => {
            // Удаляем предыдущий тост, если он еще виден
            const oldToast = document.querySelector('.copy-toast');
            if (oldToast) oldToast.remove();

            // Создаем новый тост
            const toast = document.createElement('div');
            toast.className = 'copy-toast';
            toast.innerHTML = `<i class="bx bx-check-circle"></i> Код ${hex} скопирован!`;
            document.body.appendChild(toast);
            
            // Анимация исчезновения
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transition = '0.5s';
                setTimeout(() => toast.remove(), 500);
            }, 2000);
        });
    }
});


document.addEventListener('DOMContentLoaded', () => {
    const backToTopBtn = document.getElementById('backToTop');

    if (backToTopBtn) {
        // Показываем/скрываем кнопку при скролле
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backToTopBtn.classList.add('is-visible');
            } else {
                backToTopBtn.classList.remove('is-visible');
            }
        });

        // Плавный скролл наверх при клике (фоллбэк, если в CSS нет scroll-behavior)
        backToTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});