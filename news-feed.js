(function () {
    const NEWS1_URL = 'news1.json';
    const NEWS2_URL = 'news2.json';
    const ARTICLE_PAGE = 'article.html';

    function detectDeviceMode() {
        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            window.matchMedia('(display-mode: fullscreen)').matches ||
            window.navigator.standalone === true;
        const isMobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
        const isSmallCoarse =
            window.matchMedia('(max-width: 820px)').matches &&
            window.matchMedia('(pointer: coarse)').matches;
        return isStandalone ? 'webapp' : (isMobileUA || isSmallCoarse) ? 'phone' : 'pc';
    }

    function isPcMode() {
        return detectDeviceMode() === 'pc' || document.body.classList.contains('device-pc');
    }

    function pickMedia(item, pcKey, mobileKey, fallbackKey) {
        if (!item || typeof item !== 'object') return '';
        const order = isPcMode() ? [pcKey, mobileKey, fallbackKey] : [mobileKey, pcKey, fallbackKey];
        for (const key of order) {
            if (!key) continue;
            const val = String(item[key] || '').trim();
            if (val) return val;
        }
        return '';
    }

    function isVideoUrl(url) {
        const raw = String(url || '').trim();
        if (!raw) return false;
        return /^data:video\/|^blob:.*video/i.test(raw) || /\.(mp4|webm|mov|m4v|ogg|ogv)(\?|#|$)/i.test(raw);
    }

    function hasValidItem(item) {
        if (!item || typeof item !== 'object') return false;
        return Boolean(String(item.id || '').trim() || String(item.title || '').trim());
    }

    async function fetchJsonArray(url) {
        try {
            const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) return [];
            const data = await res.json();
            if (!Array.isArray(data)) return [];
            return data.filter(hasValidItem);
        } catch (_) {
            return [];
        }
    }

    function removeNews2Section() {
        const el = document.getElementById('news2Section');
        if (el) el.remove();
    }

    function getAnchorForNews2() {
        return (
            document.getElementById('news1Feed') ||
            document.getElementById('news1List') ||
            document.querySelector('[data-feed="news1"]') ||
            document.querySelector('main') ||
            document.body
        );
    }

    function createNews2Card(item) {
        const id = encodeURIComponent(String(item.id || ''));
        const link = document.createElement('a');
        link.className = 'news-card news2-card';
        link.href = `${ARTICLE_PAGE}?source=news2&id=${id}`;
        link.style.cssText = [
            'display:flex',
            'flex-direction:column',
            'text-decoration:none',
            'color:inherit',
            'border-radius:22px',
            'overflow:hidden',
            'border:1px solid rgba(128,128,128,0.2)',
            'background:var(--surface,rgba(255,255,255,0.88))',
            'box-shadow:0 10px 26px rgba(0,0,0,0.06)'
        ].join(';');

        const vid = pickMedia(item, 'pcVideo', 'mobileVideo', 'video');
        const img = pickMedia(item, 'pcImage', 'mobileImage', 'image');
        const media = vid || img;

        if (media) {
            const wrap = document.createElement('div');
            wrap.style.cssText = 'width:100%;aspect-ratio:16/9;background:#111;overflow:hidden;';
            if (vid || isVideoUrl(media)) {
                const video = document.createElement('video');
                video.src = media;
                video.autoplay = true;
                video.muted = true;
                video.defaultMuted = true;
                video.loop = true;
                video.playsInline = true;
                video.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;';
                wrap.appendChild(video);
            } else {
                const image = document.createElement('img');
                image.src = media;
                image.alt = String(item.title || '');
                image.loading = 'lazy';
                image.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
                wrap.appendChild(image);
            }
            link.appendChild(wrap);
        }

        const body = document.createElement('div');
        body.style.cssText = 'padding:16px 18px;display:flex;flex-direction:column;gap:6px;';

        if (item.title) {
            const title = document.createElement('div');
            title.textContent = String(item.title);
            title.style.cssText = 'font-size:18px;font-weight:700;line-height:1.25;';
            body.appendChild(title);
        }
        if (item.subtitle || item.lead) {
            const sub = document.createElement('div');
            sub.textContent = String(item.subtitle || item.lead);
            sub.style.cssText = 'font-size:14px;opacity:0.75;line-height:1.4;';
            body.appendChild(sub);
        }
        if (item.cta) {
            const cta = document.createElement('span');
            cta.textContent = String(item.cta);
            cta.style.cssText = 'margin-top:6px;font-size:13px;font-weight:600;color:var(--accent,#0071e3);';
            body.appendChild(cta);
        }

        link.appendChild(body);
        return link;
    }

    let cachedNews2 = [];

    function renderNews2(items) {
        cachedNews2 = Array.isArray(items) ? items.filter(hasValidItem) : [];
        if (!cachedNews2.length) {
            removeNews2Section();
            return;
        }

        const anchor = getAnchorForNews2();
        let section = document.getElementById('news2Section');
        if (!section) {
            section = document.createElement('section');
            section.id = 'news2Section';
            section.className = 'steve-news2-section';
            section.style.cssText = [
                'width:100%',
                'max-width:1120px',
                'margin:28px auto 48px',
                'padding:0 16px',
                'display:grid',
                'grid-template-columns:repeat(auto-fit,minmax(260px,1fr))',
                'gap:18px'
            ].join(';');
            if (anchor && anchor.parentNode) anchor.insertAdjacentElement('afterend', section);
            else document.body.appendChild(section);
        }

        section.innerHTML = '';
        cachedNews2.forEach(item => section.appendChild(createNews2Card(item)));
    }

    async function init() {
        const news1 = await fetchJsonArray(NEWS1_URL);
        const news2 = await fetchJsonArray(NEWS2_URL);

        if (typeof window.renderNews1Feed === 'function') {
            window.renderNews1Feed(news1);
        }

        renderNews2(news2);

        if (window.SteveFooter && typeof window.SteveFooter.sync === 'function') {
            window.SteveFooter.sync();
        }
    }

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            fetchJsonArray(NEWS2_URL).then(items => renderNews2(items));
        }
    });

    window.addEventListener('resize', () => {
        if (cachedNews2.length) renderNews2(cachedNews2);
    }, { passive: true });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();