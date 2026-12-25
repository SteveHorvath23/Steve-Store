(function () {
    const NEWS1_URL = 'news1.json';
    const NEWS2_URL = 'news2.json';
    const ARTICLE_PAGE = 'article.html';

    let cachedNews2 = [];
    let isSyncingDom = false;
    let observerTimer = null;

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
        const sc = (item.showcase && typeof item.showcase === 'object') ? item.showcase : {};
        return Boolean(
            String(item.id || '').trim() ||
            String(item.title || '').trim() ||
            String(sc.title || '').trim() ||
            String(sc.text || '').trim()
        );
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

    function removeLegacyNewsErrorCards() {
        const nodes = document.querySelectorAll('section, article, div, .news-card, .error-card');
        nodes.forEach(el => {
            if (el.id === 'news2Section' || el.closest('#news2Section')) return;
            const text = (el.textContent || '').trim();
            if (
                /news\.json\s+nem\s+tölthető\s+be/i.test(text) ||
                (/news\.json/i.test(text) && /404/i.test(text) && text.length < 180)
            ) {
                el.remove();
            }
        });
    }

    function removeNews2Section() {
        const el = document.getElementById('news2Section');
        if (el) el.remove();
    }

    function findFooterElement() {
        return (
            document.querySelector('footer') ||
            document.getElementById('steveFooter') ||
            document.querySelector('[data-steve-footer]') ||
            null
        );
    }

    function getOrCreateNews1Container() {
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

        const footer = findFooterElement();
        if (footer && footer.parentNode === main) {
            main.insertBefore(host, footer);
        } else {
            main.prepend(host);
        }
        return host;
    }

    function renderNews1(items) {
        if (!Array.isArray(items) || !items.length) return;

        if (typeof window.renderNews1Feed === 'function') {
            window.renderNews1Feed(items);
        }

        const host = getOrCreateNews1Container();
        if (!host) return;

        const existingCards = host.querySelectorAll('.news-card, .news1-card, article, .card, .slide').length;
        if (existingCards > 0) return;

        const wrap = document.createElement('div');
        wrap.className = 'steve-news1-list';
        wrap.style.cssText = 'display:flex;flex-direction:column;gap:16px;width:100%;';

        items.forEach(item => {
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

    function renderUsersIcon() {
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 120 64');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', '#ffffff');
        svg.setAttribute('stroke-width', '4.4');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.style.cssText = [
            'width:clamp(84px,11vw,112px)',
            'height:auto',
            'aspect-ratio:120/64',
            'display:block',
            'margin:0 auto 20px',
            'flex-shrink:0'
        ].join(';');

        const specs = [
            { cx: 60, cy: 17, r: 9.5, d: 'M36 53c0-11 10.5-19.5 24-19.5S84 42 84 53' },
            { cx: 31, cy: 23, r: 7.5, d: 'M14 53c0-8.5 7.5-15 17-15 3.6 0 7 1 9.7 2.8' },
            { cx: 89, cy: 23, r: 7.5, d: 'M79.3 40.8c2.7-1.8 6.1-2.8 9.7-2.8 9.5 0 17 6.5 17 15' }
        ];

        specs.forEach(s => {
            const c = document.createElementNS(svgNS, 'circle');
            c.setAttribute('cx', String(s.cx));
            c.setAttribute('cy', String(s.cy));
            c.setAttribute('r', String(s.r));
            const p = document.createElementNS(svgNS, 'path');
            p.setAttribute('d', s.d);
            svg.appendChild(c);
            svg.appendChild(p);
        });

        return svg;
    }

    function createNews2Card(item) {
        const sc = (item && typeof item.showcase === 'object' && item.showcase) || {};
        const isFullbleed =
            item.layout === 'fullbleed' ||
            item.fullBleed === true ||
            item.edgeToEdge === true ||
            sc.layout === 'fullbleed' ||
            sc.edgeToEdge === true;
        const isNonInteractive =
            item.noArticle === true ||
            item.openArticle === false ||
            item.clickable === false;

        const host = document.createElement(isNonInteractive ? 'article' : 'a');
        host.className = 'news-card news2-card' + (isFullbleed ? ' news2-fullbleed' : '');

        if (!isNonInteractive) {
            const customUrl = String(item.url || '').trim();
            if (customUrl) {
                host.href = customUrl;
            } else {
                host.removeAttribute('href');
                host.setAttribute('aria-disabled', 'true');
            }
        }

        if (isFullbleed) {
            const gradient = String(
                sc.gradient || 'linear-gradient(180deg,#b858c8 0%,#6d47c8 52%,#4732a8 100%)'
            );

            host.style.cssText = [
                'width:100%',
                'max-width:100%',
                'min-height:clamp(340px,46vw,520px)',
                'border-radius:0',
                'border:0',
                'margin:0',
                'padding:clamp(56px,7vw,92px) clamp(22px,5vw,64px)',
                'display:flex',
                'flex-direction:column',
                'align-items:center',
                'justify-content:center',
                'text-align:center',
                'color:#ffffff',
                'background:' + gradient,
                'box-shadow:none',
                'box-sizing:border-box',
                'cursor:default',
                'user-select:none',
                '-webkit-user-select:none'
            ].join(';');

            if (sc.icon === 'users') {
                host.appendChild(renderUsersIcon());
            }

            const titleText = String(sc.title || item.title || '').trim();
            if (titleText) {
                const title = document.createElement('h2');
                title.textContent = titleText;
                title.style.cssText = [
                    'margin:0 0 14px',
                    'max-width:min(780px,100%)',
                    'font-size:clamp(28px,4vw,46px)',
                    'font-weight:700',
                    'line-height:1.12',
                    'letter-spacing:-0.025em',
                    'color:#ffffff'
                ].join(';');
                host.appendChild(title);
            }

            const bodyText = String(sc.text || item.subtitle || item.lead || '').trim();
            if (bodyText) {
                const p = document.createElement('p');
                p.textContent = bodyText;
                p.style.cssText = [
                    'margin:0 auto',
                    'max-width:min(720px,100%)',
                    'font-size:clamp(15px,1.85vw,21px)',
                    'font-weight:500',
                    'line-height:1.52',
                    'letter-spacing:-0.01em',
                    'color:rgba(255,255,255,0.95)'
                ].join(';');
                host.appendChild(p);
            }

            return host;
        }

        host.style.cssText = [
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
            host.appendChild(wrap);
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

        host.appendChild(body);
        return host;
    }

    function placeSectionBelowNews1(section) {
        const news1Host = getOrCreateNews1Container();
        const footer = findFooterElement();

        if (news1Host && news1Host.parentNode) {
            if (footer && footer.parentNode === news1Host.parentNode) {
                const next = news1Host.nextElementSibling;
                if (next !== section && next !== footer) {
                    news1Host.insertAdjacentElement('afterend', section);
                } else if (next === footer) {
                    news1Host.parentNode.insertBefore(section, footer);
                }
            } else if (news1Host.nextElementSibling !== section) {
                news1Host.insertAdjacentElement('afterend', section);
            }
            return;
        }

        if (footer && footer.parentNode && footer.previousElementSibling !== section) {
            footer.parentNode.insertBefore(section, footer);
            return;
        }

        if (section.parentNode !== document.body) {
            document.body.appendChild(section);
        }
    }

    function renderNews2(items) {
        removeLegacyNewsErrorCards();
        cachedNews2 = Array.isArray(items) ? items.filter(hasValidItem) : [];
        if (!cachedNews2.length) {
            removeNews2Section();
            return;
        }

        isSyncingDom = true;
        try {
            let section = document.getElementById('news2Section');
            if (!section) {
                section = document.createElement('section');
                section.id = 'news2Section';
                section.className = 'steve-news2-section';
            }

            section.style.cssText = [
                'display:block',
                'width:100%',
                'max-width:100%',
                'margin:24px 0 0',
                'padding:0',
                'clear:both',
                'overflow:hidden',
                'scroll-margin-top:96px'
            ].join(';');

            section.innerHTML = '';
            cachedNews2.forEach(item => section.appendChild(createNews2Card(item)));
            placeSectionBelowNews1(section);
        } finally {
            setTimeout(() => {
                isSyncingDom = false;
            }, 120);
        }
    }

    function observeFeedLayout() {
        const observer = new MutationObserver(() => {
            if (isSyncingDom || observerTimer) return;
            observerTimer = setTimeout(() => {
                observerTimer = null;
                isSyncingDom = true;
                try {
                    removeLegacyNewsErrorCards();
                    if (!cachedNews2.length) return;
                    const section = document.getElementById('news2Section');
                    if (section) placeSectionBelowNews1(section);
                } finally {
                    setTimeout(() => {
                        isSyncingDom = false;
                    }, 120);
                }
            }, 150);
        });

        observer.observe(document.body, { childList: true, subtree: true });
    }

    async function init() {
        removeLegacyNewsErrorCards();
        const news1 = await fetchJsonArray(NEWS1_URL);
        const news2 = await fetchJsonArray(NEWS2_URL);

        renderNews1(news1);
        renderNews2(news2);
        observeFeedLayout();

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