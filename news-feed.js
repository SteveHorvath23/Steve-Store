(function () {
    const NEWS1_URL = 'news1.json';
    const NEWS2_URL = 'news2.json';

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

    function getAnchorForNews2() {
        const candidates = [
            document.getElementById('news1Feed'),
            document.getElementById('news1List'),
            document.querySelector('[data-feed="news1"]'),
            document.querySelector('.news1-feed'),
            document.querySelector('main')
        ].filter(Boolean);

        for (const el of candidates) {
            if (el.children && el.children.length > 0) return el;
        }
        return candidates[0] || document.body;
    }

    function renderUsersIcon() {
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 120 64');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', '#ffffff');
        svg.setAttribute('stroke-width', '4.2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.style.cssText = 'width:96px;height:52px;display:block;margin:0 auto 14px;';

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
            host.style.cssText = [
                'grid-column:1 / -1',
                'width:100%',
                'max-width:100%',
                'border-radius:0',
                'border:0',
                'overflow:hidden',
                'display:flex',
                'flex-direction:column',
                'align-items:center',
                'justify-content:center',
                'text-align:center',
                'color:#ffffff',
                'background:' + String(sc.gradient || 'linear-gradient(180deg,#b858c8 0%,#6d47c8 48%,#4732a8 100%)'),
                'padding:clamp(48px,8vw,96px) clamp(20px,5vw,48px)',
                'box-shadow:none',
                'cursor:default',
                'position:relative',
                'z-index:1'
            ].join(';');

            if (sc.icon === 'users') {
                host.appendChild(renderUsersIcon());
            }

            const titleText = String(sc.title || item.title || '').trim();
            if (titleText) {
                const title = document.createElement('h2');
                title.textContent = titleText;
                title.style.cssText = 'margin:0 0 14px;font-size:clamp(28px,4.5vw,48px);font-weight:700;line-height:1.12;letter-spacing:-0.02em;color:#ffffff;';
                host.appendChild(title);
            }

            const bodyText = String(sc.text || item.subtitle || item.lead || '').trim();
            if (bodyText) {
                const p = document.createElement('p');
                p.textContent = bodyText;
                p.style.cssText = 'margin:0 auto;max-width:min(760px,100%);font-size:clamp(16px,2.2vw,24px);font-weight:500;line-height:1.45;color:rgba(255,255,255,0.96);';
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

    let cachedNews2 = [];

    function placeSection(section) {
        const footer = findFooterElement();
        const anchor = getAnchorForNews2();

        if (footer && footer.parentNode) {
            footer.parentNode.insertBefore(section, footer);
            return;
        }
        if (anchor && anchor.parentNode) {
            anchor.insertAdjacentElement('afterend', section);
            return;
        }
        document.body.appendChild(section);
    }

    function renderNews2(items) {
        cachedNews2 = Array.isArray(items) ? items.filter(hasValidItem) : [];
        if (!cachedNews2.length) {
            removeNews2Section();
            return;
        }

        let section = document.getElementById('news2Section');
        if (!section) {
            section = document.createElement('section');
            section.id = 'news2Section';
            section.className = 'steve-news2-section';
        }

        section.style.cssText = [
            'display:grid',
            'grid-template-columns:minmax(0,1fr)',
            'gap:18px',
            'width:100%',
            'max-width:100%',
            'margin:28px 0 48px',
            'padding:0',
            'overflow:visible',
            'clear:both',
            'visibility:visible',
            'opacity:1'
        ].join(';');

        section.innerHTML = '';
        cachedNews2.forEach(item => section.appendChild(createNews2Card(item)));
        placeSection(section);
    }

    async function init() {
        const news1 = await fetchJsonArray(NEWS1_URL);
        const news2 = await fetchJsonArray(NEWS2_URL);

        if (typeof window.renderNews1Feed === 'function') {
            window.renderNews1Feed(news1);
        }

        renderNews2(news2);

        setTimeout(() => {
            if (cachedNews2.length) {
                renderNews2(cachedNews2);
                if (window.SteveFooter && typeof window.SteveFooter.sync === 'function') {
                    window.SteveFooter.sync();
                }
            }
        }, 350);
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