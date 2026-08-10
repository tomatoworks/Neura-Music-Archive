/**
 * Neura Stream Switcher (NSS) - Main JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
    const headerOffset = 80;

    // 1. Intersection Observer for Scroll Fade-in Animations
    const fadeObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.fade-in-up').forEach(el => fadeObserver.observe(el));

    // 2. 別ページ（privacy.html 等）から index.html#slots へ遷移してきた時の自動スクロール補正
    if (window.location.hash) {
        const targetElement = document.querySelector(window.location.hash);
        if (targetElement) {
            setTimeout(() => {
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }, 200);
        }
    }

    // 3. 同一ページ内のアンカー移動（href が "#" で始まるもの限定）
    const samePageLinks = document.querySelectorAll('a[href^="#"]');
    samePageLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            if (!targetId || targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
                
                history.pushState(null, null, targetId);
            }
        });
    });

    // 4. 画像・動画エラー時のフォールバック表示
    const mediaElements = document.querySelectorAll('.feature-img, .app-screenshot, .slot-img, .demo-video, .screenshot-img');
    mediaElements.forEach(media => {
        media.addEventListener('error', function() {
            this.style.display = 'none';
            const parent = this.closest('.app-frame-wrapper, .demo-video-wrapper, .feature-media, .slot-media, .screenshot-container');
            if (parent) {
                const tag = parent.querySelector('.placeholder-tag, .screenshot-placeholder');
                if (tag) tag.style.display = 'block';
            }
        });
    });

    // 5. デモ動画のサウンドON/OFF切り替え
    const demoVideo = document.getElementById('demoVideo');
    const toggleSoundBtn = document.getElementById('toggleSoundBtn');

    if (demoVideo && toggleSoundBtn) {
        const btnText = toggleSoundBtn.querySelector('span');

        toggleSoundBtn.addEventListener('click', () => {
            if (demoVideo.muted) {
                demoVideo.muted = false;
                demoVideo.currentTime = 0;
                demoVideo.play();
                toggleSoundBtn.classList.add('is-active');
                if (btnText) btnText.textContent = '消音にする';
            } else {
                demoVideo.muted = true;
                toggleSoundBtn.classList.remove('is-active');
                if (btnText) btnText.textContent = 'サウンドをオンにする';
            }
        });
    }
});