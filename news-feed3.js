(function () {
    const FEED_CONTAINER_IDS = ['newsFeed3', 'news-feed3', 'steveNewsFeed3', 'newsFeed2', 'news-feed2', 'newsFeed'];
    const MOBILE_BREAKPOINT = 820;

    const esc = (v) => String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const isMobile = () => window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;

    const pickMedia = (item) => {
        const mobile = isMobile();
        const video = mobile
            ? (item.mobileVideo || item.pcVideo || '')
            : (item.pcVideo || item.mobileVideo || '');
        const image = mobile
            ? (item.mobileImage || item.pcImage || item.posterMobile || item.posterPc || '')
            : (item.pcImage || item.mobileImage || item.posterPc || item.posterMobile || '');
        const poster = mobile
            ? (item.posterMobile || item.mobileImage || item.posterPc || item.pcImage || '')
            : (item.posterPc || item.pcImage || item.posterMobile || item.mobileImage || '');
        return {
            video: String(video || '').trim(),
            image: String(image || '').trim(),
            poster: String(poster || '').trim()
        };
    };

    const appleMarkSvg = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z"/></svg>`;

    function ensureStyles() {
        if (document.getElementById('nf3-styles')) return;
        const style = document.createElement('style');
        style.id = 'nf3-styles';
        style.textContent = `
            .nf3-stack {
                display: flex;
                flex-direction: column;
                gap: 14px;
                width: 100%;
                margin-bottom: 14px;
            }
            .nf3-card {
                position: relative;
                width: 100%;
                min-height: clamp(500px, 64vw, 690px);
                border-radius: 26px;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: flex-start;
                padding: clamp(32px, 5vw, 52px) 20px 0;
                text-align: center;
                cursor: pointer;
                transition: transform 0.2s ease;
            }
            .nf3-card.is-light {
                background: #f5f5f7;
                color: #1d1d1f;
            }
            .nf3-card.is-dark {
                background: #000000;
                color: #ffffff;
            }
            .nf3-copy {
                position: relative;
                z-index: 3;
                max-width: 680px;
                margin: 0 auto;
            }
            .nf3-title {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                font-size: clamp(34px, 5.2vw, 56px);
                font-weight: 700;
                letter-spacing: -0.03em;
                line-height: 1.05;
            }
            .nf3-subtitle {
                margin-top: 8px;
                font-size: clamp(18px, 2.5vw, 26px);
                font-weight: 400;
                line-height: 1.28;
                letter-spacing: -0.015em;
            }
            .nf3-actions {
                margin-top: 18px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 12px;
                flex-wrap: wrap;
            }
            .nf3-btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 10px 22px;
                border-radius: 999px;
                font-size: 16px;
                font-weight: 500;
                text-decoration: none;
                border: 1.5px solid #0071e3;
                cursor: pointer;
            }
            .nf3-btn-primary {
                background: #0071e3;
                color: #ffffff;
            }
            .nf3-card.is-light .nf3-btn-secondary {
                background: transparent;
                color: #0071e3;
            }
            .nf3-card.is-dark .nf3-btn-secondary {
                background: rgba(0, 0, 0, 0.45);
                color: #ffffff;
            }
            .nf3-media-wrap {
                position: relative;
                z-index: 1;
                width: 100%;
                flex: 1 1 auto;
                min-height: 290px;
                margin-top: 22px;
                display: flex;
                align-items: flex-end;
                justify-content: center;
            }
            .nf3-media {
                width: min(920px, 100%);
                height: clamp(280px, 40vw, 450px);
                object-fit: contain;
                object-position: bottom center;
                display: block;
            }
            .nf3-media.is-video {
                width: 100%;
                height: clamp(300px, 44vw, 490px);
                object-fit: cover;
            }
            .nf3-toggle-btn {
                position: absolute;
                right: 16px;
                top: 16px;
                z-index: 5;
                width: 40px;
                height: 40px;
                border-radius: 999px;
                border: 1px solid rgba(255, 255, 255, 0.25);
                background: rgba(34, 34, 36, 0.72);
                color: #ffffff;
                display: grid;
                place-items: center;
                cursor: pointer;
                backdrop-filter: blur(10px);
            }
            @media (max-width: 820px) {
                .nf3-card {
                    border-radius: 22px;
                    min-height: 540px;
                }
                .nf3-media,
                .nf3-media.is-video {
                    width: 100%;
                    height: 330px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    async function fetchJsonSafe(url) {
        try {
            const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) return [];
            const data = await res.json();
            return Array.isArray(data) ? data : [];
        } catch (_) {
            return [];
        }
    }

    function renderCard(item) {
        const themeClass = item.theme === 'dark' ? 'is-dark' : 'is-light';
        const articleUrl = item.url || `article3.html?id=${encodeURIComponent(item.id || '')}`;
        const secondaryUrl = item.secondaryUrl || `${articleUrl}#buy`;
        const media = pickMedia(item);
        const isWatch = /watch/i.test(`${item.badge || ''} ${item.title || ''}`);

        const card = document.createElement('article');
        card.className = `nf3-card ${themeClass}`;
        card.dataset.articleUrl = articleUrl;

        const mediaHtml = media.video
            ? `<video class="nf3-media is-video" src="${esc(media.video)}" poster="${esc(media.poster)}" autoplay muted loop playsinline></video>`
            : (media.image ? `<img class="nf3-media" src="${esc(media.image)}" alt="${esc(item.title || '')}" loading="lazy">` : '');

        card.innerHTML = `
            <div class="nf3-copy">
                <h2 class="nf3-title">${isWatch ? appleMarkSvg : ''}<span>${esc(item.title || '')}</span></h2>
                ${item.subtitle ? `<p class="nf3-subtitle">${esc(item.subtitle)}</p>` : ''}
                <div class="nf3-actions">
                    <a class="nf3-btn nf3-btn-primary" href="${esc(articleUrl)}">${esc(item.primaryCta || 'Bővebben')}</a>
                    <a class="nf3-btn nf3-btn-secondary" href="${esc(secondaryUrl)}">${esc(item.secondaryCta || 'Vásárlás')}</a>
                </div>
            </div>
            <div class="nf3-media-wrap">${mediaHtml}</div>
            ${media.video ? `<button type="button" class="nf3-toggle-btn" aria-label="Lejátszás / Szünet">❚❚</button>` : ''}
        `;

        card.addEventListener('click', (e) => {
            if (e.target.closest('a, button')) return;
            window.location.href = articleUrl;
        });

        const toggleBtn = card.querySelector('.nf3-toggle-btn');
        const videoEl = card.querySelector('video');
        if (toggleBtn && videoEl) {
            toggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (videoEl.paused) {
                    videoEl.play().catch(() => {});
                    toggleBtn.textContent = '❚❚';
                } else {
                    videoEl.pause();
                    toggleBtn.textContent = '▶';
                }
            });
        }

        return card;
    }

    async function mount() {
        ensureStyles();
        const items = await fetchJsonSafe('news3.json');
        if (!items.length) return;

        const existing = document.querySelector('.nf3-stack');
        if (existing) existing.remove();

        const stack = document.createElement('div');
        stack.className = 'nf3-stack';
        items.forEach((item) => stack.appendChild(renderCard(item)));

        const dedicated = document.getElementById('newsFeed3') || document.getElementById('news-feed3') || document.getElementById('steveNewsFeed3');
        if (dedicated) {
            dedicated.innerHTML = '';
            dedicated.appendChild(stack);
            return;
        }

        const feed2Target = FEED_CONTAINER_IDS.map((id) => document.getElementById(id)).find(Boolean);
        if (feed2Target) {
            feed2Target.prepend(stack);
            return;
        }

        document.body.prepend(stack);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
    } else {
        mount();
    }

    let lastIsMobile = isMobile();
    window.addEventListener('resize', () => {
        const nowMobile = isMobile();
        if (nowMobile !== lastIsMobile) {
            lastIsMobile = nowMobile;
            mount();
        }
    }, { passive: true });
})();