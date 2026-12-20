// KATEGÓRIA: KARBANTARTÓ (JS)
window.SteveModules = window.SteveModules || {};

window.SteveModules.karbantartas = (() => {
    const messages = [
        'Hamarosan elérhető — új kollekcióinkat finomhangoljuk.',
        'Steve Store karbantartás alatt — rövid frissítés zajlik.'
    ];
    let index = 0;
    let timer = null;

    function setScrollLock(locked) {
        document.documentElement.classList.toggle('scroll-locked', locked);
        document.body.classList.toggle('scroll-locked', locked);
    }

    function startRotation() {
        clearInterval(timer);
        const el = document.getElementById('maintenanceRotatingText');
        if (!el) return;
        const tick = () => {
            el.style.opacity = '0';
            setTimeout(() => {
                el.textContent = messages[index];
                el.style.opacity = '1';
                index = (index + 1) % messages.length;
            }, 220);
        };
        tick();
        timer = setInterval(tick, 3400);
    }

    function open() {
        const ov = document.getElementById('maintenanceOverlay');
        if (!ov) return;
        setScrollLock(true);
        ov.classList.add('open');
        ov.setAttribute('aria-hidden', 'false');
        startRotation();
    }

    function unlock() {
        clearInterval(timer);
        timer = null;
        setScrollLock(false);
        const ov = document.getElementById('maintenanceOverlay');
        const closeBtn = document.getElementById('closeMaintenanceBtn');
        if (ov) {
            ov.classList.remove('open');
            ov.setAttribute('aria-hidden', 'true');
        }
        if (closeBtn) closeBtn.classList.remove('revealed');
        window.SteveModules.betolto?.run();
    }

    function bind() {
        document.getElementById('lockSiteBtn')?.addEventListener('click', open);
        document.getElementById('closeMaintenanceBtn')?.addEventListener('click', unlock);
        document.addEventListener('keydown', (e) => {
            const ov = document.getElementById('maintenanceOverlay');
            if (ov?.classList.contains('open') && e.altKey && e.shiftKey && e.key.toLowerCase() === 'u') {
                e.preventDefault();
                unlock();
            }
        });
    }

    return { open, unlock, bind };
})();
