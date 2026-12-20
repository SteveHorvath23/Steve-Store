// KATEGÓRIA: BETÖLTŐ (JS)
window.SteveModules = window.SteveModules || {};

window.SteveModules.betolto = {
    run(onComplete) {
        const preloader = document.getElementById('preloader');
        const bar = document.getElementById('preloaderBar');
        const percentEl = document.getElementById('preloaderPercent');
        const textEl = document.getElementById('preloaderText');
        if (!preloader || !bar || !percentEl || !textEl) {
            if (typeof onComplete === 'function') onComplete();
            return;
        }

        preloader.classList.remove('hidden');
        bar.style.width = '0%';
        percentEl.textContent = '0%';
        textEl.textContent = 'Kollekció betöltése...';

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
};

window.runPreloader = (cb) => window.SteveModules.betolto.run(cb);
