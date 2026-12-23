(function () {
    const NEWS_URL = 'news.json';
    const POLL_INTERVAL_MS = 5000;
    let lastSignature = '';
    let isFetching = false;
    let archiveOpen = false;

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

    function resolveViewHref(item) {
        if (item && item.id) return `article.html?id=${encodeURIComponent(item.id)}`;
        return item && item.link ? item.link : 'wallpapers.html';
    }

    function renderMedia(item, altText, className = '') {
        const cls = className ? ` class="${className}"` : '';
        if (item && item.video) {
            const poster = item.image ? ` poster="${escapeHtml(item.image)}"` : '';
            return `<video src="${escapeHtml(item.video)}"${poster}${cls} autoplay muted loop playsinline preload="metadata"></video>`;
        }
        if (item && item.image) {
            return `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(altText)}"${cls} loading="lazy">`;
        }
        return '';
    }

    function renderPcLayout(items, container) {
        const freshItems = items.slice(0, 6);
        const olderItems = items.slice(6);

        const sizeMap = ['pc-card--hero', 'pc-card--mid', 'pc-card--mid', 'pc-card--small', 'pc-card--small', 'pc-card--small'];
        const featuredHtml = freshItems.map((item, idx) => `
            <a class="pc-card ${sizeMap[idx] || 'pc-card--small'}" href="${escapeHtml(resolveViewHref(item))}">
                <div class="pc-media">${renderMedia(item, item.title || 'Tartalom')}</div>
                <div class="pc-body">
                    <div>
                        <div class="pc-tag">${escapeHtml(item.tag || 'FRISSÍTÉS')}</div>
                        <h2 class="pc-title">${escapeHtml(item.title || 'Új tartalom')}</h2>
                    </div>
                    <div class="pc-date">${escapeHtml(item.date || '')}</div>
                </div>
            </a>
        `).join('');

        const olderHtml = olderItems.length ? `
            <section class="pc-older-section" aria-label="Régebbi tartalmak">
                <div class="pc-older-grid">
                    ${olderItems.map(item => `
                        <a class="pc-older-item" href="${escapeHtml(resolveViewHref(item))}">
                            <div class="pc-older-thumb">${renderMedia(item, item.title || 'Archív tartalom')}</div>
                            <div class="pc-older-meta">
                                <span class="pc-older-tag">${escapeHtml(item.tag || 'FRISSÍTÉS')}</span>
                                <h3 class="pc-older-title">${escapeHtml(item.title || 'Új tartalom')}</h3>
                                <span class="pc-older-date">${escapeHtml(item.date || '')}</span>
                            </div>
                        </a>
                    `).join('')}
                </div>
            </section>
        ` : '';

        const archivePanelHtml = `
            <div class="archive-action-wrap">
                <button type="button" class="archive-btn" id="archiveToggleBtn">
                    ${archiveOpen ? 'Archívum elrejtése' : 'Archívum megtekintése'}
                </button>
            </div>
            <div class="archive-panel ${archiveOpen ? 'open' : ''}" id="archivePanel">
                ${olderItems.length ? `
                    <div class="pc-older-grid">
                        ${olderItems.map(item => `
                            <a class="pc-older-item" href="${escapeHtml(resolveViewHref(item))}">
                                <div class="pc-older-thumb">${renderMedia(item, item.title || 'Archív tartalom')}</div>
                                <div class="pc-older-meta">
                                    <span class="pc-older-tag">${escapeHtml(item.tag || 'ARCHÍVUM')}</span>
                                    <h3 class="pc-older-title">${escapeHtml(item.title || 'Új tartalom')}</h3>
                                    <span class="pc-older-date">${escapeHtml(item.date || '')}</span>
                                </div>
                            </a>
                        `).join('')}
                    </div>
                ` : '<p class="news-empty-sub">Jelenleg nincs további archivált tartalom a 6 friss elem mellett.</p>'}
            </div>
        `;

        container.innerHTML = `
            <section class="news-section" aria-label="Közzétett újdonságok">
                <div class="news-header">
                    <h1 class="news-heading">Újdonságok</h1>
                    <span class="news-live-pill">Élő figyelés</span>
                </div>
                <div class="news-scroll">
                    <div class="pc-featured-grid">${featuredHtml}</div>
                    ${olderHtml}
                    ${archivePanelHtml}
                </div>
            </section>
        `;

        const btn = document.getElementById('archiveToggleBtn');
        const panel = document.getElementById('archivePanel');
        if (btn && panel) {
            btn.addEventListener('click', () => {
                archiveOpen = !archiveOpen;
                panel.classList.toggle('open', archiveOpen);
                btn.textContent = archiveOpen ? 'Archívum elrejtése' : 'Archívum megtekintése';
            });
        }
    }

    function renderNews(items, container) {
        if (!container) return;

        if (!Array.isArray(items) || items.length === 0) {
            container.innerHTML = `
                <section class="news-section" aria-label="Újdonságok">
                    <div class="news-header">
                        <h1 class="news-heading">Újdonságok</h1>
                        <span class="news-live-pill">Élő figyelés</span>
                    </div>
                    <div class="news-scroll">
                        <section class="news-empty" aria-live="polite">
                            <p class="news-empty-title">Még nincs közzétett újdonság</p>
                            <p class="news-empty-sub">Amint frissül a tartalom, itt azonnal megjelenik.</p>
                        </section>
                    </div>
                </section>
            `;
            return;
        }

        renderPcLayout(items, container);
    }

    async function syncNews(force = false) {
        if (isFetching) return;
        const container = getTargetContainer();
        if (!container) return;

        isFetching = true;
        try {
            const res = await fetch(`${NEWS_URL}?t=${Date.now()}`, {
                cache: 'no-store',
                headers: { 'Cache-Control': 'no-cache' }
            });
            if (!res.ok) return;
            const rawText = await res.text();
            if (!force && rawText === lastSignature) return;
            const parsed = JSON.parse(rawText);
            lastSignature = rawText;
            renderNews(parsed, container);
        } catch (_) {
            // Hiba esetén a meglévő tartalom megmarad
        } finally {
            isFetching = false;
        }
    }

    window.SteveNewsWatcher = {
        sync: syncNews,
        start() {
            syncNews(true);
            setInterval(() => syncNews(false), POLL_INTERVAL_MS);
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) syncNews(true);
            });
        }
    };
})();
