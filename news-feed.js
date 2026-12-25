(function () {
    const NEWS1_URL = 'news1.json';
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

    async function fetchNews1() {
        try {
            const res = await fetch(`${NEWS1_URL}?t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) return [];
            const data = await res.json();
            if (!Array.isArray(data)) return [];
            return data.filter(hasValidItem);
        } catch (_) {
            return [];
        }
    }

    function getNews1Container() {
        let host =
            document.getElementById('news1Feed') ||
            document.getElementById('news1List') ||
            document.querySelector('[data-feed="news1"]') ||
            document.querySelector('.news1-feed') ||
            document.querySelector('#newsFeed') ||
            document.querySelector('.news-feed');

        if (host) return host;

        const main = document.querySelector('main') || document.body;
        host = document.createElement('section');
        host.id = 'news1Feed';
        host.className = 'steve-news1-feed';
        host.style.cssText = 'display:flex;flex-direction:column;gap:16px;width:100%;max-width:980px;margin:0 auto 20px;padding:0 16px;box-sizing:border-box;';

        const footer =
            document.querySelector('footer') ||
            document.getElementById('steveFooter') ||
            document.querySelector('[data-steve-footer]');

        if (footer && footer.parentNode === main) {
            main.insertBefore(host, footer);
        } else {
            main.prepend(host);
        }
        return host;
    }

    function renderNews1(items) {
        const list = Array.isArray(items) ? items.filter(hasValidItem) : [];
        if (!list.length) return;

        if (typeof window.renderNews1Feed === 'function') {
            window.renderNews1Feed(list);
        }

        const host = getNews1Container();
        if (!host) return;

        const existingCards = host.querySelectorAll('.news-card, .news1-card, article, .card, .slide').length;
        if (existingCards > 0) return;

        const wrap = document.createElement('div');
        wrap.className = 'steve-news1-list';
        wrap.style.cssText = 'display:flex;flex-direction:column;gap:16px;width:100%;';

        list.forEach(item => {
            const card = document.createElement('a');
            card.className = 'news-card news1-card';
            const id = encodeURIComponent(String(item.id || ''));
            card.href = `${ARTICLE_PAGE}?id=${id}`;
            card.style.cssText = [
                'display:flex',
                'flex-direction:column',
                'text-decoration:none',
                'color:inherit',
                'border-radius:22px',
                'overflow:hidden',
                'border:1px solid rgba(128,128,128,0.18)',
                'background:var(--surface,rgba(255,255,255,0.92))',
                'box-shadow:0 10px 26px rgba(0,0,0,0.06)'
            ].join(';');

            const vid = pickMedia(item, 'pcVideo', 'mobileVideo', 'video');
            const img = pickMedia(item, 'pcImage', 'mobileImage', 'image');
            const media = vid || img;

            if (media) {
                const mWrap = document.createElement('div');
                mWrap.style.cssText = 'width:100%;aspect-ratio:16/9;background:#111;overflow:hidden;';
                if (vid || isVideoUrl(media)) {
                    const video = document.createElement('video');
                    video.src = media;
                    video.autoplay = true;
                    video.muted = true;
                    video.defaultMuted = true;
                    video.loop = true;
                    video.playsInline = true;
                    video.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;';
                    mWrap.appendChild(video);
                } else {
                    const image = document.createElement('img');
                    image.src = media;
                    image.alt = String(item.title || '');
                    image.loading = 'lazy';
                    image.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
                    mWrap.appendChild(image);
                }
                card.appendChild(mWrap);
            }

            const body = document.createElement('div');
            body.style.cssText = 'padding:16px 18px;display:flex;flex-direction:column;gap:6px;';
            if (item.title) {
                const title = document.createElement('div');
                title.textContent = String(item.title);
                title.style.cssText = 'font-size:19px;font-weight:700;line-height:1.25;';
                body.appendChild(title);
            }
            if (item.subtitle || item.lead) {
                const sub = document.createElement('div');
                sub.textContent = String(item.subtitle || item.lead);
                sub.style.cssText = 'font-size:14px;opacity:0.78;line-height:1.42;';
                body.appendChild(sub);
            }
            card.appendChild(body);
            wrap.appendChild(card);
        });

        host.appendChild(wrap);
    }

    async function init() {
        const news1 = await fetchNews1();
        renderNews1(news1);

        if (window.SteveFooter && typeof window.SteveFooter.sync === 'function') {
            window.SteveFooter.sync();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();