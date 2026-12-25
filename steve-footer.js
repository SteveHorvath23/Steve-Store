(function () {
    const FOOTER_ID = 'steveFooter';

    function injectStyles() {
        if (document.getElementById('steveSharedFooterStyles')) return;
        const style = document.createElement('style');
        style.id = 'steveSharedFooterStyles';
        style.textContent = `
            footer.steve-footer--hidden { display: none; }
            footer.steve-footer--flow {
                position: relative;
                width: 100%;
                margin: 28px auto 0;
                max-width: 980px;
                background: transparent;
                color: var(--text-secondary, #6e6e73);
                border-top: 1px solid var(--line-color, rgba(0, 0, 0, 0.12));
                opacity: 0;
                visibility: hidden;
                transform: translateY(14px);
                transition: opacity 0.3s ease, transform 0.3s ease, visibility 0.3s ease;
            }
            footer.steve-footer--flow.is-visible {
                opacity: 1;
                visibility: visible;
                transform: translateY(0);
            }
            .steve-footer-inner {
                padding: 18px 8px calc(10px + env(safe-area-inset-bottom));
                font-size: 12px;
                line-height: 1.48;
            }
            .steve-footer-bottom {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
            }
            .steve-footer-legal {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                align-items: center;
            }
            .steve-footer-legal a {
                color: inherit;
                text-decoration: none;
            }
            .steve-footer-legal a:hover {
                text-decoration: underline;
            }
            .steve-legal-sep {
                opacity: 0.45;
            }
        `;
        document.head.appendChild(style);
    }

    function ensureFooterElement() {
        let footer = document.getElementById(FOOTER_ID);
        if (!footer) {
            footer = document.createElement('footer');
            footer.id = FOOTER_ID;
            footer.className = 'steve-footer--hidden';
            footer.setAttribute('data-steve-footer', '');
            footer.innerHTML = `
                <div class="steve-footer-inner">
                    <div class="steve-footer-bottom">
                        <span>Copyright © 2026 Steve Store. Minden jog fenntartva.</span>
                        <div class="steve-footer-legal">
                            <a href="index.html">Főoldal</a>
                            <span class="steve-legal-sep">|</span>
                            <a href="article.html">Cikkek</a>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(footer);
        }
        return footer;
    }

    function getScrollContainer() {
        return (
            document.querySelector('.news-scroll') ||
            document.querySelector('.article-scroll') ||
            document.querySelector('.video-scroll') ||
            document.scrollingElement ||
            document.documentElement
        );
    }

    function isWindowScroller(el) {
        return el === document.documentElement || el === document.body || el === document.scrollingElement;
    }

    let attachedTarget = null;
    let sentinel = null;

    function updateVisibility() {
        const footer = document.getElementById(FOOTER_ID);
        if (!footer || !footer.classList.contains('steve-footer--flow')) return;

        const target = getScrollContainer();
        if (!target) {
            footer.classList.add('is-visible');
            return;
        }

        if (isWindowScroller(target)) {
            const docHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
            const fits = docHeight <= window.innerHeight + 8;
            const nearBottom = (window.scrollY + window.innerHeight) >= (docHeight - 160);
            footer.classList.toggle('is-visible', fits || nearBottom);
            return;
        }

        const fitsWithoutScroll = target.scrollHeight <= target.clientHeight + 8;
        const nearBottom = (target.scrollTop + target.clientHeight) >= (target.scrollHeight - 160);
        const sentinelNear = sentinel ? (sentinel.getBoundingClientRect().top <= window.innerHeight + 80) : false;
        footer.classList.toggle('is-visible', fitsWithoutScroll || nearBottom || sentinelNear);
    }

    function syncPlacement() {
        const footer = ensureFooterElement();
        const lockScreen = document.getElementById('lockScreen');
        const splashScreen = document.getElementById('splashScreen');

        const isFixedScreen =
            (lockScreen && lockScreen.classList.contains('active')) ||
            (splashScreen && !splashScreen.classList.contains('hidden'));

        if (isFixedScreen) {
            footer.classList.remove('steve-footer--flow', 'is-visible');
            footer.classList.add('steve-footer--hidden');
            return;
        }

        footer.classList.remove('steve-footer--hidden');
        footer.classList.add('steve-footer--flow');

        const target = getScrollContainer();
        if (target && !isWindowScroller(target) && footer.parentNode !== target) {
            if (!sentinel) {
                sentinel = document.createElement('div');
                sentinel.style.cssText = 'width:100%;height:1px;pointer-events:none;';
            }
            target.appendChild(sentinel);
            target.appendChild(footer);
        }

        const eventTarget = isWindowScroller(target) ? window : target;
        if (eventTarget && attachedTarget !== eventTarget) {
            if (attachedTarget) attachedTarget.removeEventListener('scroll', updateVisibility);
            eventTarget.addEventListener('scroll', updateVisibility, { passive: true });
            attachedTarget = eventTarget;
        }

        updateVisibility();
    }

    function init() {
        injectStyles();
        syncPlacement();
        window.addEventListener('resize', syncPlacement, { passive: true });
        document.addEventListener('steve:news-synced', syncPlacement);

        const observer = new MutationObserver(() => syncPlacement());
        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['class'],
            childList: false
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.SteveFooter = {
        sync: syncPlacement,
        updateVisibility
    };
})();