// KATEGÓRIA: FŐOLDAL (JS) — összeköti a betöltő és karbantartó fájlokat
const STEVE_FILES = {
    betoltoHtml: './bet%C3%B6lt%C5%91%20index.html',
    betoltoJs: './bet%C3%B6lt%C5%91%20index.js',
    karbantartoHtml: './karbantart%C3%B3%20index.html',
    karbantartoJs: './karbantart%C3%B3%20index.js'
};

function applySteveLogos() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 210" fill="none"><path d="M168 35C148 16 112 10 79 20C45 30 22 54 27 78C32 102 68 111 108 118C148 125 180 137 177 161C174 185 134 198 92 195C54 192 26 179 16 164" stroke="#1d1d1f" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M245 32L224 183M195 89L283 84" stroke="#1d1d1f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M300 133C336 132 365 117 366 99C367 84 349 77 330 84C302 94 287 125 292 154C297 180 326 189 362 179" stroke="#1d1d1f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M402 89L430 179L474 87" stroke="#1d1d1f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M510 133C546 132 575 117 576 99C577 84 559 77 540 84C512 94 497 125 502 154C507 180 546 188 618 175" stroke="#1d1d1f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    document.querySelectorAll('.steve-logo-img').forEach((img) => { img.src = url; });
}

function loadScriptOnce(src) {
    return new Promise((resolve) => {
        if (document.querySelector(`script[data-steve-src="${src}"]`)) return resolve();
        const s = document.createElement('script');
        s.src = src;
        s.dataset.steveSrc = src;
        s.onload = resolve;
        s.onerror = resolve;
        document.body.appendChild(s);
    });
}

async function mountCategoryFile(url, mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) mount.innerHTML = await res.text();
    } catch (_) {}
}

window.addEventListener('DOMContentLoaded', async () => {
    await Promise.all([
        mountCategoryFile(STEVE_FILES.betoltoHtml, 'moduleMountBetolto'),
        mountCategoryFile(STEVE_FILES.karbantartoHtml, 'moduleMountKarbantarto')
    ]);
    await Promise.all([
        loadScriptOnce(STEVE_FILES.betoltoJs),
        loadScriptOnce(STEVE_FILES.karbantartoJs)
    ]);
    applySteveLogos();
    window.SteveModules?.karbantartas?.bind?.();
    window.SteveModules?.betolto?.run?.();
});
