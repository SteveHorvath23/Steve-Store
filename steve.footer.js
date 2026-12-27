(function () {
    const FOOTER_ID = 'steveFooter';
    const SCROLL_RESTORE_KEY = 'steve_feed_restore_scroll_v1';
    const RENDER_VERSION = '6';

    let attachedTarget = null;
    let sentinel = null;
    let syncing = false;

    function getCopyrightText() {
        const year = new Date().getFullYear();
        return `Copyright © ${year} Steve Store. Minden jog fenntartva.`;
    }

    function injectStyles() {
        const existing = document.getElementById('steveSharedFooterStyles');
        if (existing) existing.remove();

        const style = document.createElement('style');
        style.id = 'steveSharedFooterStyles';
        style.textContent = `
            footer.steve-footer--hidden { display: none !important; }
            footer.steve-footer--flow {
                position: relative;
                width: 100%;
                margin: 28px auto 0;
                max-width: 980px;
                background: transparent;
                color: var(--text-secondary, #6e6e73);
                border-top: 1px solid var(--line-color, rgba(0, 0, 0, 0.14));
                opacity: 0;
                visibility: hidden;
                transform: translateY(10px);
                transition: opacity 0.25s ease, transform 0.25s ease, visibility 0.25s ease;
                clear: both;
            }
            footer.steve-footer--flow.is-visible {
                opacity: 1;
                visibility: visible;
                transform: translateY(0);
            }
            .steve-footer-inner {
                padding: 16px 4px calc(18px + env(safe-area-inset-bottom));
                font-size: 13px;
                line-height: 1.5;
                font-weight: 400;
            }
            .steve-footer-bottom {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                gap: 8px;
            }
            .steve-footer-legal {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 10px;
                order: 1;
            }
            .steve-footer-copy {
                color: var(--text-secondary, #6e6e73);
                order: 2;
            }
            .steve-footer-legal a {
                color: var(--text-secondary, #6e6e73);
                text-decoration: none;
            }
            .steve-footer-legal a:hover {
                color: var(--text, #1d1d1f);
                text-decoration: underline;
            }
            .steve-legal-sep {
                color: var(--line-color, rgba(0, 0, 0, 0.22));
                user-select: none;
            }
            body.theme-dark .steve-legal-sep {
                color: rgba(255, 255, 255, 0.22);
            }
        `;
        document.head.appendChild(style);
    }

    function removeDuplicateFooters(keepFooter) {
        document.querySelectorAll('footer, .site-footer, #siteFooter, [data-steve-footer]').forEach((el) => {
            if (el !== keepFooter) el.remove();
        });
    }

    function ensureFooterElement() {
        let footer = document.getElementById(FOOTER_ID);
        if (!footer) {
            footer = document.createElement('footer');
            footer.id = FOOTER_ID;
            footer.className = 'steve-footer--hidden';
            footer.setAttribute('data-steve-footer', 'true');
        }
        removeDuplicateFooters(footer);
        return footer;
    }

    function markBackRestoreFlag() {
        try {
            sessionStorage.setItem(SCROLL_RESTORE_KEY, '1');
        } catch (_) {}
    }

    function bindFooterNavHandlers(footer) {
        if (footer.dataset.steveNavBound === '1') return;
        footer.addEventListener('click', (event) => {
            const link = event.target && event.target.closest ? event.target.closest('.steve-footer-legal a') : null;
            if (!link) return;
            markBackRestoreFlag();
        });
        footer.dataset.steveNavBound = '1';
    }

    function renderFooterContent(footer) {
        const copyText = getCopyrightText();
        const renderKey = `${RENDER_VERSION}:${copyText}`;
        if (footer.dataset.steveRendered === renderKey) {
            bindFooterNavHandlers(footer);
            return;
        }
        footer.innerHTML = `
            <div class="steve-footer-inner">
                <div class="steve-footer-bottom">
                    <nav class="steve-footer-legal" aria-label="Oldal navigáció">
                        <a href="status.html" data-footer-nav="status">Rendszerállapot</a>
                        <span class="steve-legal-sep" aria-hidden="true">|</span>
                        <a href="https://beta.apple.com/" data-footer-nav="articles">Apple Beta Software program</a>
                    </nav>
                    <span class="steve-footer-copy">${copyText}</span>
                </div>
            </div>
        `;
        bindFooterNavHandlers(footer);
        footer.dataset.steveRendered = renderKey;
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

    function updateVisibility() {
        const footer = document.getElementById(FOOTER_ID);
        if (!footer || !footer.classList.contains('steve-footer--flow')) return;

        const scrollEl = getScrollContainer();
        if (!scrollEl || isWindowScroller(scrollEl)) {
            const docHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
            const fits = docHeight <= window.innerHeight + 8;
            const nearBottom = (window.scrollY + window.innerHeight) >= (docHeight - 160);
            footer.classList.toggle('is-visible', fits || nearBottom);
            return;
        }

        const fitsWithoutScroll = scrollEl.scrollHeight <= scrollEl.clientHeight + 8;
        const nearBottom = (scrollEl.scrollTop + scrollEl.clientHeight) >= (scrollEl.scrollHeight - 160);
        const sentinelNear = sentinel ? (sentinel.getBoundingClientRect().top <= window.innerHeight + 80) : false;
        footer.classList.toggle('is-visible', fitsWithoutScroll || nearBottom || sentinelNear);
    }

    function syncPlacement() {
        if (syncing) return;
        syncing = true;
        try {
            const footer = ensureFooterElement();
            renderFooterContent(footer);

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

            const scrollEl = getScrollContainer();
            if (scrollEl && !isWindowScroller(scrollEl)) {
                if (!sentinel) {
                    sentinel = document.createElement('div');
                    sentinel.setAttribute('data-steve-footer-sentinel', 'true');
                    sentinel.style.cssText = 'width:100%;height:1px;pointer-events:none;clear:both;';
                }
                if (sentinel.parentNode !== scrollEl) {
                    scrollEl.appendChild(sentinel);
                }
                if (footer.parentNode !== scrollEl || footer.previousElementSibling !== sentinel) {
                    scrollEl.appendChild(footer);
                }
            } else if (footer.parentNode !== document.body) {
                document.body.appendChild(footer);
            }

            const eventTarget = isWindowScroller(scrollEl) ? window : scrollEl;
            if (eventTarget && attachedTarget !== eventTarget) {
                if (attachedTarget) attachedTarget.removeEventListener('scroll', updateVisibility);
                eventTarget.addEventListener('scroll', updateVisibility, { passive: true });
                attachedTarget = eventTarget;
            }

            updateVisibility();
        } finally {
            syncing = false;
        }
    }

    function init() {
        injectStyles();
        syncPlacement();
        window.addEventListener('resize', syncPlacement, { passive: true });
        window.addEventListener('pageshow', syncPlacement, { passive: true });
        document.addEventListener('steve:news-synced', syncPlacement);
        setInterval(syncPlacement, 60000);

        const observer = new MutationObserver(() => syncPlacement());
        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['class'],
            childList: false
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }

    window.SteveFooter = {
        sync: syncPlacement,
        updateVisibility
    };
})();
