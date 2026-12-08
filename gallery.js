// Gallery lightbox

document.addEventListener('DOMContentLoaded', () => {
    const items = [...document.querySelectorAll('.gallery-item')];
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const closeButton = document.getElementById('lightbox-close');
    const prevButton = document.getElementById('lightbox-prev');
    const nextButton = document.getElementById('lightbox-next');
    const counter = document.getElementById('lightbox-counter');

    if (!items.length || !lightbox) return;

    const images = items.map((item) => {
        const img = item.querySelector('img');
        return { src: img.currentSrc || img.src, alt: img.alt };
    });

    let currentIndex = 0;
    let lastFocused = null;

    const render = () => {
        const image = images[currentIndex];
        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;
        counter.textContent = `${currentIndex + 1} / ${images.length}`;
    };

    const open = (index) => {
        lastFocused = document.activeElement;
        currentIndex = index;
        render();
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('lightbox-open');
        closeButton.focus();
    };

    const close = () => {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('lightbox-open');
        lastFocused?.focus();
    };

    const step = (delta) => {
        currentIndex = (currentIndex + delta + images.length) % images.length;
        render();
    };

    items.forEach((item, index) => {
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `Open ${images[index].alt}`);
        item.addEventListener('click', () => open(index));
        item.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                open(index);
            }
        });
    });

    closeButton.addEventListener('click', close);
    prevButton.addEventListener('click', () => step(-1));
    nextButton.addEventListener('click', () => step(1));

    lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox || event.target.classList.contains('lightbox-content')) close();
    });

    document.addEventListener('keydown', (event) => {
        if (!lightbox.classList.contains('active')) return;
        if (event.key === 'Escape') close();
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
        if (event.key === 'Tab') {
            // keep focus inside the viewer
            const focusable = [closeButton, prevButton, nextButton];
            const i = focusable.indexOf(document.activeElement);
            event.preventDefault();
            const next = event.shiftKey ? (i - 1 + focusable.length) % focusable.length : (i + 1) % focusable.length;
            focusable[next].focus();
        }
    });

    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (event) => {
        touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });
    lightbox.addEventListener('touchend', (event) => {
        const diff = touchStartX - event.changedTouches[0].screenX;
        if (Math.abs(diff) > 50) step(diff > 0 ? 1 : -1);
    });
});