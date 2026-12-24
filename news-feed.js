(function () {
    const NEWS_URL = 'news.json';
    const POLL_INTERVAL_MS = 5000;
    const SCROLL_STORAGE_KEY = 'steve_feed_scroll_top_v1';
    const RETURN_FLAG_KEY = 'steve_feed_restore_scroll_v1';

    let lastSignature = '';
    let isFetching = false;
    let archiveOpen = false;
    let savedScrollTop = 0;
    let boundScroller = null;

    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getTargetContainer() {
        return document.getElementById('hirek-tartalom') || document.getElementById('tartalom');
    }

    function getScroller(container) {
        const root = container || getTargetContainer();
        return root ? root.querySelector('.news-scroll') : null;
    }

    function readStoredScroll() {
        try {
            const raw = sessionStorage.getItem(SCROLL_STORAGE_KEY);
            const num = Number(raw);
            return Number.isFinite(num) && num >= 0 ? num : 0;
        } catch (_) {
            return 0;
        }
    }

    function writeStoredScroll(value) {
        const safe = Math.max(0, Math.round(Number(value) || 0));
        savedScrollTop = safe;
        try {
            sessionStorage.setItem(SCROLL_STORAGE_KEY, String(safe));
        } catch (_) {}
    }

    function captureCurrentScroll(container) {
        const scroller = getScroller(container);
        if (scroller) {
            writeStoredScroll(scroller.scrollTop);
        }
    }

    function restoreScrollPosition(container, preferredTop = null) {
        const scroller = getScroller(container);
        if (!scroller) return;

        const targetTop =
            typeof preferredTop === 'number' && Number.isFinite(preferredTop)
                ? Math.max(0, preferredTop)
                : Math.max(savedScrollTop, readStoredScroll());

        if (targetTop <= 0) return;

        const applyNow = () => {
            scroller.scrollTop = targetTop;
        };

        applyNow();
        requestAnimationFrame(() => {
            applyNow();
            requestAnimationFrame(applyNow);
        });
        setTimeout(applyNow, 60);
        setTimeout(applyNow, 220);
    }

    function attachScrollListener(container) {
        const scroller = getScroller(container);
        if (!scroller || scroller === boundScroller) return;

        boundScroller = scroller;
        scroller.addEventListener(
            'scroll',
            () => {
                writeStoredScroll(scroller.scrollTop);
            },
            { passive: true }
        );
    }

    function attachCardClickCapture(container) {
        if (!container || container.dataset.scrollCaptureBound === '1') return;
        container.dataset.scrollCaptureBound = '1';

        container.addEventListener(
            'click',
            (e) => {
                const link = e.target.closest('a.pc-card, a.mob-card, a.mob-older-item, a.sc-slide');
                if (!link) return;
                captureCurrentScroll(container);
                try {
                    sessionStorage.setItem(RETURN_FLAG_KEY, '1');
                } catch (_) {}
            },
            true
        );
    }

    function getDeviceMode() {
        if (document.body.classList.contains('device-webapp')) return 'webapp';
        if (document.body.classList.contains('device-phone')) return 'phone';
        return 'pc';
    }

    function resolveViewHref(item) {
        if (item && item.id) return `article.html?id=${encodeURIComponent(item.id)}`;
        return 'article.html';
    }

    function isVideoSource(src, itemOrEntry) {
        const raw = String(src || '').trim();
        if (!raw) return false;
        const hint = String(
            (itemOrEntry && (itemOrEntry.kind || itemOrEntry.mediaType || itemOrEntry.type)) || ''
        ).toLowerCase();
        if (hint === 'video' || hint === 'mp4') return true;
        if (/^data:video\/|^blob:.*video/i.test(raw)) return true;
        if (/\.(mp4|webm|mov|m4v|ogg|ogv)(\?|#|$)/i.test(raw)) return true;
        return false;
    }

    function renderMedia(item, altText) {
        const videoSrc = item && item.video ? String(item.video).trim() : '';
        const imageSrc = item && item.image ? String(item.image).trim() : '';
        const chosen = videoSrc || imageSrc;
        if (!chosen) return '';
        if (videoSrc || isVideoSource(chosen, item)) {
            return `<video src="${escapeHtml(chosen)}" autoplay muted loop playsinline preload="metadata" disablepictureinpicture controlslist="nodownload noplaybackrate nofullscreen noremoteplayback" style="pointer-events:none;"></video>`;
        }
        return `<img src="${escapeHtml(chosen)}" alt="${escapeHtml(altText)}" loading="lazy">`;
    }

    function renderArchivePanel(olderItems) {
        return `
            <div class="archive-action-wrap">
                <button type="button" class="archive-btn" id="archiveToggleBtn">
                    ${archiveOpen ? 'Archívum elrejtése' : 'Archívum megtekintése'}
                </button>
            </div>
            <div class="archive-panel ${archiveOpen ? 'open' : ''}" id="archivePanel">
                ${olderItems.length ? `
                    <div class="mob-older-list">
                        ${olderItems.map(item => `
                            <a class="mob-older-item" href="${escapeHtml(resolveViewHref(item))}">
                                <div class="mob-older-thumb">${renderMedia(item, item.title || 'Archív tartalom')}</div>
                                <div class="mob-older-meta">
                                    <span class="mob-older-tag">${escapeHtml(item.tag || 'FRISSÍTÉS')}</span>
                                    <h3 class="mob-older-title">${escapeHtml(item.title || 'Új tartalom')}</h3>
                                    <span class="mob-older-date">${escapeHtml(item.date || '')}</span>
                                </div>
                            </a>
                        `).join('')}
                    </div>
                ` : '<p class="news-empty-sub">Jelenleg nincs további archivált tartalom a 6 friss bejegyzés mellett.</p>'}
            </div>
        `;
    }

    function bindArchiveToggle(container) {
        const btn = document.getElementById('archiveToggleBtn');
        const panel = document.getElementById('archivePanel');
        if (btn && panel) {
            btn.addEventListener('click', () => {
                const prevScroll = getScroller(container)?.scrollTop ?? savedScrollTop;
                archiveOpen = !archiveOpen;
                panel.classList.toggle('open', archiveOpen);
                btn.textContent = archiveOpen ? 'Archívum elrejtése' : 'Archívum megtekintése';
                restoreScrollPosition(container, prevScroll);
            });
        }
    }

    function preserveCarouselBeforeRender(container) {
        const existing = container ? container.querySelector('.steve-hero-carousel') : null;
        return existing ? existing.cloneNode(true) : null;
    }

    function reattachCarouselAfterRender(container, savedCarousel) {
        const scroller = getScroller(container);
        if (!scroller || !savedCarousel) return;
        if (!scroller.querySelector('.steve-hero-carousel')) {
            scroller.insertBefore(savedCarousel, scroller.firstChild);
        }
    }

    function renderPcLayout(items, container, preserveTop) {
        const freshItems = items.slice(0, 6);
        const olderItems = items.slice(6);
        const savedCarousel = preserveCarouselBeforeRender(container);

        const cardsHtml = freshItems.map(item => `
            <a class="pc-card" href="${escapeHtml(resolveViewHref(item))}">
                <div class="pc-media">${renderMedia(item, item.title || 'Tartalom')}</div>
                <div class="pc-body">
                    <div class="pc-tag">${escapeHtml(item.tag || 'FRISSÍTÉS')}</div>
                    <h2 class="pc-title">${escapeHtml(item.title || 'Új tartalom')}</h2>
                    <div class="pc-date">${escapeHtml(item.date || '')}</div>
                </div>
            </a>
        `).join('');

        container.innerHTML = `
            <section class="news-section" aria-label="Közzétett újdonságok">
                <div class="news-scroll">
                    <div class="pc-board">
                        <div class="pc-featured-grid">${cardsHtml}</div>
                    </div>
                    ${renderArchivePanel(olderItems)}
                </div>
            </section>
        `;
        reattachCarouselAfterRender(container, savedCarousel);
        boundScroller = null;
        attachScrollListener(container);
        attachCardClickCapture(container);
        bindArchiveToggle(container);
        restoreScrollPosition(container, preserveTop);
    }

    function renderMobileOrWebAppLayout(items, container, preserveTop) {
        const freshItems = items.slice(0, 6);
        const olderItems = items.slice(6);
        const savedCarousel = preserveCarouselBeforeRender(container);

        const cardsHtml = freshItems.map(item => `
            <a class="mob-card" href="${escapeHtml(resolveViewHref(item))}">
                <div class="mob-media">${renderMedia(item, item.title || 'Tartalom')}</div>
                <div class="mob-body">
                    <span class="mob-tag">${escapeHtml(item.tag || 'FRISSÍTÉS')}</span>
                    <h2 class="mob-title">${escapeHtml(item.title || 'Új tartalom')}</h2>
                    <span class="mob-date">${escapeHtml(item.date || '')}</span>
                </div>
            </a>
        `).join('');

        container.innerHTML = `
            <section class="news-section" aria-label="Közzétett újdonságok">
                <div class="news-scroll">
                    <div class="mob-featured-list">${cardsHtml}</div>
                    ${renderArchivePanel(olderItems)}
                </div>
            </section>
        `;
        reattachCarouselAfterRender(container, savedCarousel);
        boundScroller = null;
        attachScrollListener(container);
        attachCardClickCapture(container);
        bindArchiveToggle(container);
        restoreScrollPosition(container, preserveTop);
    }

    function renderNews(items, container, preserveTop) {
        if (!container) return;
        if (!Array.isArray(items) || items.length === 0) {
            const savedCarousel = preserveCarouselBeforeRender(container);
            container.innerHTML = `
                <section class="news-section" aria-label="Újdonságok">
                    <div class="news-scroll">
                        <section class="news-empty" aria-live="polite">
                            <p class="news-empty-title">Még nincs közzétett újdonság</p>
                            <p class="news-empty-sub">Amint frissül a tartalom, itt azonnal megjelenik.</p>
                        </section>
                    </div>
                </section>
            `;
            reattachCarouselAfterRender(container, savedCarousel);
            boundScroller = null;
            attachScrollListener(container);
            return;
        }
        if (getDeviceMode() === 'pc') renderPcLayout(items, container, preserveTop);
        else renderMobileOrWebAppLayout(items, container, preserveTop);
    }

    async function syncNews(force = false) {
        if (isFetching) return;
        const container = getTargetContainer();
        if (!container) return;

        captureCurrentScroll(container);
        const shouldRestore = (() => {
            try {
                const flag = sessionStorage.getItem(RETURN_FLAG_KEY) === '1';
                if (flag) sessionStorage.removeItem(RETURN_FLAG_KEY);
                return flag;
            } catch (_) {
                return false;
            }
        })();
        const targetTop = shouldRestore ? readStoredScroll() : savedScrollTop;

        isFetching = true;
        try {
            const res = await fetch(`${NEWS_URL}?t=${Date.now()}`, {
                cache: 'no-store',
                headers: { 'Cache-Control': 'no-cache' }
            });
            if (!res.ok) return;
            const rawText = await res.text();
            if (!force && rawText === lastSignature) {
                attachScrollListener(container);
                attachCardClickCapture(container);
                restoreScrollPosition(container, targetTop);
                return;
            }
            const parsed = JSON.parse(rawText);
            lastSignature = rawText;
            renderNews(parsed, container, targetTop);
            document.dispatchEvent(new CustomEvent('steve:news-synced', { detail: { items: parsed } }));
        } catch (_) {
            restoreScrollPosition(container, targetTop);
        } finally {
            isFetching = false;
        }
    }

    window.addEventListener('pageshow', () => {
        const container = getTargetContainer();
        if (container) {
            attachScrollListener(container);
            restoreScrollPosition(container, readStoredScroll());
        }
    });

    window.addEventListener('pagehide', () => {
        captureCurrentScroll(getTargetContainer());
    });

    window.SteveNewsWatcher = {
        sync: syncNews,
        resetScroll() {
            writeStoredScroll(0);
            const scroller = getScroller();
            if (scroller) scroller.scrollTop = 0;
        },
        start() {
            savedScrollTop = readStoredScroll();
            syncNews(true);
            setInterval(() => syncNews(false), POLL_INTERVAL_MS);
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) syncNews(true);
                else captureCurrentScroll(getTargetContainer());
            });
        }
    };
})();