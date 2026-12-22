(function () {
    const NEWS_URL = 'news.json';
    const POLL_INTERVAL_MS = 5000;
    let lastSignature = '';
    let isFetching = false;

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

    function renderError(message, container) {
        container.innerHTML = `
            <section class="news-empty" aria-live="polite">
                <p class="news-empty-title">Nem sikerült betölteni a tartalmat</p>
                <p class="news-empty-sub">${escapeHtml(message)}</p>
            </section>
        `;
    }

    function renderNews(items, container) {
        if (!container) return;

        if (!Array.isArray(items) || items.length === 0) {
            container.innerHTML = `
                <section class="news-empty" aria-live="polite">
                    <p class="news-empty-title">Még nincs közzétett újdonság</p>
                    <p class="news-empty-sub">Amint frissül a tartalom, itt azonnal megjelenik.</p>
                </section>
            `;
            return;
        }

        const cardsHtml = items.map(item => {
            const tag = item.tag ? `<span class="news-tag">${escapeHtml(item.tag)}</span>` : '';
            const date = item.date ? `<span class="news-date">${escapeHtml(item.date)}</span>` : '';
            const title = escapeHtml(item.title || 'Új tartalom');
            const summary = item.summary ? `<p class="news-summary">${escapeHtml(item.summary)}</p>` : '';
            const image = item.image
                ? `<div class="news-media"><img src="${escapeHtml(item.image)}" alt="${title}" loading="lazy"></div>`
                : '';
            const link = item.link
                ? `<a class="news-link" href="${escapeHtml(item.link)}">${escapeHtml(item.linkLabel || 'Részletek')}</a>`
                : '';

            return `
                <article class="news-card">
                    ${image}
                    <div class="news-body">
                        <div class="news-meta">${tag}${date}</div>
                        <h2 class="news-title">${title}</h2>
                        ${summary}
                        ${link}
                    </div>
                </article>
            `;
        }).join('');

        container.innerHTML = `
            <section class="news-section" aria-label="Közzétett újdonságok">
                <div class="news-header">
                    <h1 class="news-heading">Újdonságok</h1>
                    <span class="news-live-pill">Élő figyelés</span>
                </div>
                <div class="news-grid">${cardsHtml}</div>
            </section>
        `;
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
            if (!res.ok) {
                renderError(`HTTP ${res.status} — ellenőrizd a news.json fájlt.`, container);
                return;
            }

            const rawText = await res.text();
            if (!force && rawText === lastSignature) return;

            const parsed = JSON.parse(rawText);
            lastSignature = rawText;
            renderNews(parsed, container);
        } catch (err) {
            renderError('Hibás JSON formátum a tartalomfájlban.', container);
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
