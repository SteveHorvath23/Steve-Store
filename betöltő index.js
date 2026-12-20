// --- BETÖLTŐ OLDAL ---
function runPreloader(onComplete) {
    const bar = document.getElementById('preloaderBar');
    const percentEl = document.getElementById('preloaderPercent');
    const textEl = document.getElementById('preloaderText');
    const preloader = document.getElementById('preloader');
    if (!preloader || !bar || !percentEl || !textEl) return;

    preloader.classList.remove('hidden');
    bar.style.width = '0%';
    percentEl.textContent = '0%';

    let p = 0;
    const iv = setInterval(() => {
        p += Math.floor(Math.random() * 5) + 2;
        if (p >= 100) {
            p = 100;
            clearInterval(iv);
            textEl.textContent = 'Kész.';
            setTimeout(() => {
                preloader.classList.add('hidden');
                if (typeof onComplete === 'function') onComplete();
            }, 320);
        }
        bar.style.width = p + '%';
        percentEl.textContent = p + '%';
    }, 60);
}
