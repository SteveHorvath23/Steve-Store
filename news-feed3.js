(function () {
    const MOBILE_BREAKPOINT = 820;

    const esc = (v) => String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const isMobile = () => window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;

    const getHost = () =>
        document.getElementById('steve-feed3-slot') ||
        document.getElementById('newsFeed3') ||
        document.getElementById('steve-feed-body') ||
        document.getElementById('newsScroll');

    const sanitizeSvg = (raw) => {
        const s = String(raw || '').trim();
        if (!/<svg[\s>]/i.test(s) || !/<\/svg>/i.test(s)) return '';
        if (/on\w+\s*=|javascript:|<script|<iframe|<object|<embed/i.test(s)) return '';
        return s;
    };

    const isImageUrl = (raw) => {
        const s = String(raw || '').trim();
        if (!s) return false;
        if (/^data:image\//i.test(s)) return true;
        if (/^(https?:\/\/|\/|\.\/|\.\.\/)/i.test(s) && /\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i.test(s)) {
            return true;
        }
        return false;
    };

    const pickMedia = (item) => {
        const mobile = isMobile();
        const video = mobile
            ? (item.mobileVideo || item.pcVideo || '')
            : (item.pcVideo || item.mobileVideo || '');
        const image = mobile
            ? (item.mobileImage || item.pcImage || item.posterMobile || item.posterPc || item.image || '')
            : (item.pcImage || item.mobileImage || item.posterPc || item.posterMobile || item.image || '');
        const fallbackImage = mobile
            ? (item.pcImage || item.posterPc || item.posterMobile || item.mobileImage || item.image || '')
            : (item.mobileImage || item.posterMobile || item.posterPc || item.pcImage || item.image || '');
        const poster = mobile
            ? (item.posterMobile || item.mobileImage || item.posterPc || item.pcImage || '')
            : (item.posterPc || item.pcImage || item.posterMobile || item.mobileImage || '');
        return {
            video: String(video || '').trim(),
            image: String(image || '').trim(),
            fallbackImage: String(fallbackImage || '').trim(),
            poster: String(poster || '').trim()
        };
    };

    const pickSubtitles = (item) => {
        const mobile = isMobile();
        const line1 = mobile
            ? String(item.subtitleMobile || item.subtitle || '').trim()
            : String(item.subtitlePc || item.subtitle || '').trim();
        const line2 = mobile
            ? String(item.subtitleContinueMobile || item.subtitle2Mobile || item.subtitleContinue || item.subtitle2 || '').trim()
            : String(item.subtitleContinuePc || item.subtitle2Pc || item.subtitleContinue || item.subtitle2 || '').trim();
        return { line1, line2 };
    };

    const appleMarkSvg = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z"/></svg>`;

    const buildTitleContent = (item, isWatch) => {
        const mobile = isMobile();
        const rawTitle = String(item.title || '').trim();

        const svgCandidate = mobile
            ? (item.titleSvgMobile || item.titleSvg || item.titleSvgPc || '')
            : (item.titleSvgPc || item.titleSvg || item.titleSvgMobile || '');
        const imgCandidate = mobile
            ? (item.titleImageMobile || item.titleImage || item.titleImagePc || '')
            : (item.titleImagePc || item.titleImage || item.titleImageMobile || '');

        if (rawTitle) {
            const inlineSvg = sanitizeSvg(rawTitle);
            if (inlineSvg) {
                return `<span class="nf3-title-media is-svg">${inlineSvg}</span>`;
            }
            if (isImageUrl(rawTitle)) {
                return `<img class="nf3-title-media is-img" src="${esc(rawTitle)}" alt="${esc(item.badge || item.id || '')}" loading="eager">`;
            }
            return `${isWatch ? appleMarkSvg : ''}<span>${esc(rawTitle)}</span>`;
        }

        const safeSvg = sanitizeSvg(svgCandidate);
        if (safeSvg) {
            return `<span class="nf3-title-media is-svg">${safeSvg}</span>`;
        }

        const imgUrl = String(imgCandidate || '').trim();
        if (imgUrl) {
            return `<img class="nf3-title-media is-img" src="${esc(imgUrl)}" alt="${esc(item.badge || item.id || '')}" loading="eager">`;
        }

        return '';
    };

    function syncViewportBleed() {
        const host = getHost();
        if (!host) return;

        host.style.overflow = 'visible';
        host.style.overflowX = 'visible';
        host.style.maxWidth = 'none';

        const rect = host.getBoundingClientRect();
        const clientW = document.documentElement.clientWidth || window.innerWidth || 0;
        const leftOffset = rect.left;
        const rightGap = Math.max(0, clientW - rect.right);
        const bleedW = Math.max(clientW, rect.width + Math.max(0, leftOffset) + rightGap);

        host.style.setProperty('--nf3-bleed-x', `${-leftOffset}px`);
        host.style.setProperty('--nf3-bleed-w', `${bleedW}px`);
    }

    function ensureStyles() {
        let style = document.getElementById('nf3-styles');
        if (!style) {
            style = document.createElement('style');
            style.id = 'nf3-styles';
            document.head.appendChild(style);
        }
        style.textContent = `
            html, body {
                overflow-x: clip;
            }
            #steve-feed3-slot,
            .nf3-feed,
            .nf3-feed * {
                box-sizing: border-box;
            }
            #steve-feed3-slot {
                --nf3-gap: 12px;
                --nf3-bleed-x: 0px;
                --nf3-bleed-w: 100vw;
                position: relative;
                width: 100%;
                border-radius: 0 !important;
                overflow: visible !important;
                background: #ffffff;
            }
            .nf3-feed {
                position: relative;
                left: var(--nf3-bleed-x, 0px);
                display: flex;
                flex-direction: column;
                align-items: stretch;
                gap: 0;
                width: var(--nf3-bleed-w, 100vw);
                max-width: none !important;
                margin: 0;
                padding: 0;
                background: #ffffff;
                border-radius: 0 !important;
            }
            .nf3-divider {
                flex: 0 0 var(--nf3-gap);
                width: 100%;
                height: var(--nf3-gap);
                background: #ffffff;
                border-radius: 0 !important;
            }
            .nf3-section {
                position: relative;
                width: 100%;
                height: 550px;
                min-height: 550px;
                border-radius: 0 !important;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: flex-start;
                padding: 28px 24px 0;
                text-align: center;
                cursor: default;
                border: 0 !important;
            }
            .nf3-section.is-light {
                background: #f5f5f7;
                color: #1d1d1f;
            }
            .nf3-section.is-dark {
                background: #000000;
                color: #ffffff;
            }
            .nf3-copy {
                position: relative;
                z-index: 3;
                max-width: 720px;
                margin: 0 auto;
                padding: 0 24px;
                flex: 0 0 auto;
            }
            .nf3-title {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                margin: 0;
                font-size: clamp(28px, 3.8vw, 44px);
                font-weight: 700;
                letter-spacing: -0.03em;
                line-height: 1.06;
            }
            .nf3-title-media.is-svg {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                line-height: 1;
            }
            .nf3-title-media.is-svg svg {
                display: block;
                height: clamp(30px, 4vw, 48px);
                width: auto;
                max-width: min(420px, 82vw);
                fill: currentColor;
            }
            .nf3-title-media.is-img {
                display: block;
                height: clamp(30px, 4vw, 48px);
                width: auto;
                max-width: min(420px, 82vw);
                object-fit: contain;
            }
            .nf3-subtitle {
                margin: 6px auto 0;
                max-width: 640px;
                font-size: clamp(16px, 1.9vw, 21px);
                font-weight: 400;
                line-height: 1.3;
                letter-spacing: -0.01em;
                opacity: 0.92;
            }
            .nf3-cta-row {
                margin-top: 14px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                flex-wrap: wrap;
            }
            .nf3-cta {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 8px 18px;
                border-radius: 999px;
                font-size: 14px;
                font-weight: 500;
                text-decoration: none;
                border: 1.5px solid #0071e3;
                cursor: pointer;
            }
            .nf3-cta--primary {
                background: #0071e3;
                color: #ffffff;
            }
            .nf3-section.is-light .nf3-cta--secondary {
                background: transparent;
                color: #0071e3;
            }
            .nf3-section.is-dark .nf3-cta--secondary {
                background: rgba(255, 255, 255, 0.08);
                color: #ffffff;
            }
            .nf3-media-box {
                position: absolute;
                inset: 0;
                z-index: 1;
                width: 100%;
                height: 100%;
                margin: 0;
                padding: 0;
                border-radius: 0 !important;
                overflow: hidden;
            }
            .nf3-media-box::after {
                content: "";
                position: absolute;
                inset: 0;
                pointer-events: none;
                z-index: 2;
            }
            .nf3-section.is-light .nf3-media-box::after {
                background: linear-gradient(
                    180deg,
                    rgba(245, 245, 247, 0.72) 0%,
                    rgba(245, 245, 247, 0.22) 38%,
                    rgba(245, 245, 247, 0.04) 70%,
                    rgba(245, 245, 247, 0.16) 100%
                );
            }
            .nf3-section.is-dark .nf3-media-box::after {
                background: linear-gradient(
                    180deg,
                    rgba(0, 0, 0, 0.68) 0%,
                    rgba(0, 0, 0, 0.22) 38%,
                    rgba(0, 0, 0, 0.08) 70%,
                    rgba(0, 0, 0, 0.28) 100%
                );
            }
            .nf3-media,
            .nf3-media.is-video {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                object-fit: cover;
                object-position: center;
                display: block;
                border-radius: 0 !important;
                image-rendering: -webkit-optimize-contrast;
                transform: translateZ(0);
            }
            .nf3-pause-btn {
                position: absolute;
                right: 24px;
                bottom: 20px;
                z-index: 5;
                width: 38px;
                height: 38px;
                border-radius: 999px;
                border: 1px solid rgba(255, 255, 255, 0.28);
                background: rgba(34, 34, 36, 0.72);
                color: #ffffff;
                display: grid;
                place-items: center;
                cursor: pointer;
                backdrop-filter: blur(10px);
            }
            @media (min-width: 821px) {
                .nf3-section {
                    width: 100% !important;
                    height: 550px !important;
                    min-height: 550px !important;
                    max-height: 550px !important;
                    padding: 28px 24px 0 !important;
                }
                .nf3-section.is-light .nf3-title,
                .nf3-section.is-light .nf3-subtitle {
                    text-shadow: 0 2px 18px rgba(245, 245, 247, 0.92);
                }
                .nf3-section.is-dark .nf3-title,
                .nf3-section.is-dark .nf3-subtitle {
                    text-shadow: 0 2px 18px rgba(0, 0, 0, 0.85);
                }
                .nf3-media-box {
                    position: absolute !important;
                    inset: 0 !important;
                    width: 100% !important;
                    height: 100% !important;
                    max-width: none !important;
                    margin: 0 !important;
                    padding: 0 !important;
                }
                .nf3-media,
                .nf3-media.is-video {
                    position: absolute !important;
                    inset: 0 !important;
                    width: 100% !important;
                    height: 100% !important;
                    object-fit: cover !important;
                    object-position: center !important;
                }
                .nf3-pause-btn {
                    right: 24px !important;
                    bottom: 20px !important;
                }
            }
            @media (max-width: 820px) {
                #steve-feed3-slot {
                    --nf3-gap: 10px;
                    margin: 0 !important;
                }
                .nf3-divider {
                    width: 100% !important;
                }
                .nf3-section {
                    width: 100% !important;
                    height: 500px !important;
                    min-height: 500px !important;
                    padding: 32px 20px 0 !important;
                    justify-content: flex-start !important;
                    border-radius: 0 !important;
                }
                .nf3-copy {
                    padding: 0 !important;
                }
                .nf3-title {
                    font-size: 36px !important;
                    line-height: 1.06 !important;
                }
                .nf3-title svg {
                    width: 28px !important;
                    height: 28px !important;
                }
                .nf3-subtitle {
                    font-size: 21px !important;
                    line-height: 1.32 !important;
                    max-width: 340px !important;
                }
                .nf3-title-media.is-svg svg,
                .nf3-title-media.is-img {
                    height: 44px !important;
                    max-width: min(350px, 90vw) !important;
                }
                .nf3-section.is-light .nf3-title,
                .nf3-section.is-light .nf3-subtitle {
                    text-shadow: 0 2px 18px rgba(245, 245, 247, 0.92);
                }
                .nf3-section.is-dark .nf3-title,
                .nf3-section.is-dark .nf3-subtitle {
                    text-shadow: 0 2px 18px rgba(0, 0, 0, 0.85);
                }
                .nf3-media-box {
                    position: absolute !important;
                    top: 0 !important;
                    left: 0 !important;
                    width: 100% !important;
                    height: 500px !important;
                    min-height: 500px !important;
                    max-height: 500px !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    flex: none !important;
                    display: block !important;
                }
                .nf3-media,
                .nf3-media.is-video {
                    position: absolute !important;
                    top: 0 !important;
                    left: 0 !important;
                    width: 100% !important;
                    height: 500px !important;
                    min-width: 100% !important;
                    min-height: 500px !important;
                    max-width: 100% !important;
                    max-height: 500px !important;
                    object-fit: cover !important;
                    object-position: center bottom !important;
                    transform: none !important;
                }
                .nf3-pause-btn {
                    right: 16px !important;
                    top: 16px !important;
                    bottom: auto !important;
                }
            }
        `;
    }

    function createDivider() {
        const div = document.createElement('div');
        div.className = 'nf3-divider';
        div.setAttribute('aria-hidden', 'true');
        return div;
    }

    function buildSection(item) {
        const themeClass = item.theme === 'dark' ? 'is-dark' : 'is-light';
        const primaryUrl = String(item.primaryUrl || item.url || `article3.html?id=${encodeURIComponent(item.id || '')}`).trim();
        const secondaryUrl = String(item.secondaryUrl || item.buyUrl || `${primaryUrl}#buy`).trim();
        const media = pickMedia(item);
        const isWatch = /watch/i.test(`${item.badge || ''} ${item.title || ''}`);
        const titleContent = buildTitleContent(item, isWatch);
        const { line1, line2 } = pickSubtitles(item);
        const subtitleHtml = line1 || line2
            ? `<p class="nf3-subtitle">${esc(line1)}${line1 && line2 ? '<br class="nf3-sub-br">' : ''}${esc(line2)}</p>`
            : '';

        const section = document.createElement('section');
        section.className = `nf3-section ${themeClass}`;

        const fallbackSrc = media.poster || media.image || media.fallbackImage || '';
        const mediaHtml = media.video
            ? `<video class="nf3-media is-video" src="${esc(media.video)}" poster="${esc(fallbackSrc)}" autoplay muted loop playsinline></video>`
            : (media.image
                ? `<img class="nf3-media" src="${esc(media.image)}" data-fallback="${esc(media.fallbackImage)}" alt="${esc(item.title || '')}" loading="eager">`
                : '');

        section.innerHTML = `
            <div class="nf3-copy">
                ${titleContent ? `<h2 class="nf3-title">${titleContent}</h2>` : ''}
                ${subtitleHtml}
                <div class="nf3-cta-row">
                    <a class="nf3-cta nf3-cta--primary" href="${esc(primaryUrl)}">${esc(item.primaryCta || 'Bővebben')}</a>
                    <a class="nf3-cta nf3-cta--secondary" href="${esc(secondaryUrl)}">${esc(item.secondaryCta || 'Vásárlás')}</a>
                </div>
            </div>
            <div class="nf3-media-box">${mediaHtml}</div>
            ${media.video ? `<button type="button" class="nf3-pause-btn" aria-label="Leállítás / Indítás">❚❚</button>` : ''}
        `;

        const titleImg = section.querySelector('img.nf3-title-media');
        if (titleImg) {
            titleImg.addEventListener('error', () => {
                titleImg.closest('.nf3-title')?.remove();
            }, { once: true });
        }

        const imgEl = section.querySelector('img.nf3-media');
        if (imgEl) {
            imgEl.addEventListener('error', () => {
                const fb = imgEl.dataset.fallback || '';
                if (fb && imgEl.src !== fb) {
                    imgEl.dataset.fallback = '';
                    imgEl.src = fb;
                } else {
                    imgEl.remove();
                }
            }, { once: false });
        }

        const pauseBtn = section.querySelector('.nf3-pause-btn');
        const videoEl = section.querySelector('video');
        if (pauseBtn && videoEl) {
            videoEl.addEventListener('error', () => {
                pauseBtn.remove();
                if (fallbackSrc) {
                    const img = document.createElement('img');
                    img.className = 'nf3-media';
                    img.src = fallbackSrc;
                    img.alt = item.title || '';
                    videoEl.replaceWith(img);
                } else {
                    videoEl.remove();
                }
            }, { once: true });

            pauseBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (videoEl.paused) {
                    videoEl.play().catch(() => {});
                    pauseBtn.textContent = '❚❚';
                } else {
                    videoEl.pause();
                    pauseBtn.textContent = '▶';
                }
            });
        }

        return section;
    }

    function renderNews3Feed(items) {
        if (!Array.isArray(items) || !items.length) return;
        ensureStyles();

        const host = getHost();
        if (!host) return;

        let feed = host.querySelector('.nf3-feed');
        if (!feed) {
            feed = document.createElement('div');
            feed.className = 'nf3-feed';
            host.prepend(feed);
        }

        feed.innerHTML = '';
        feed.appendChild(createDivider());
        items.forEach((item) => {
            feed.appendChild(buildSection(item));
            feed.appendChild(createDivider());
        });

        requestAnimationFrame(syncViewportBleed);
    }

    window.renderNews3Feed = renderNews3Feed;

    async function autoLoad() {
        try {
            const res = await fetch(`news3.json?t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            if (Array.isArray(data)) renderNews3Feed(data);
        } catch (_) {}
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            syncViewportBleed();
            autoLoad();
        });
    } else {
        syncViewportBleed();
        autoLoad();
    }

    let lastMobile = isMobile();
    window.addEventListener('resize', () => {
        syncViewportBleed();
        const nowMobile = isMobile();
        if (nowMobile !== lastMobile) {
            lastMobile = nowMobile;
            autoLoad();
        }
    }, { passive: true });

    window.addEventListener('load', syncViewportBleed, { passive: true });

    if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(syncViewportBleed);
        const startObserving = () => {
            const host = getHost();
            if (host) {
                ro.observe(host);
                if (host.parentElement) ro.observe(host.parentElement);
            }
        };
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', startObserving, { once: true });
        } else {
            startObserving();
        }
    }
})();
