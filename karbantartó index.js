// --- KARBANTARTÓ OLDAL ---
const maintenanceMessages = [
    'Hamarosan elérhető — új kollekcióinkat finomhangoljuk.',
    'Steve Store karbantartás alatt — rövid frissítés zajlik.'
];
let maintenanceIndex = 0;
let maintenanceTimer = null;

function setMaintenanceScrollLock(locked) {
    document.documentElement.classList.toggle('scroll-locked', locked);
    document.body.classList.toggle('scroll-locked', locked);
}

function startMaintenanceRotation() {
    clearInterval(maintenanceTimer);
    const el = document.getElementById('maintenanceRotatingText');
    if (!el) return;

    const tick = () => {
        el.style.opacity = '0';
        setTimeout(() => {
            el.textContent = maintenanceMessages[maintenanceIndex];
            el.style.opacity = '1';
            maintenanceIndex = (maintenanceIndex + 1) % maintenanceMessages.length;
        }, 220);
    };

    tick();
    maintenanceTimer = setInterval(tick, 3400);
}

function openMaintenanceOverlay() {
    const ov = document.getElementById('maintenanceOverlay');
    if (!ov) return;
    setMaintenanceScrollLock(true);
    ov.classList.add('open');
    ov.setAttribute('aria-hidden', 'false');
    startMaintenanceRotation();
}

function unlockMaintenanceOverlay() {
    clearInterval(maintenanceTimer);
    maintenanceTimer = null;
    setMaintenanceScrollLock(false);

    const ov = document.getElementById('maintenanceOverlay');
    const closeBtn = document.getElementById('closeMaintenanceBtn');
    if (ov) {
        ov.classList.remove('open');
        ov.setAttribute('aria-hidden', 'true');
    }
    if (closeBtn) closeBtn.classList.remove('revealed');
    if (typeof runPreloader === 'function') runPreloader();
}

document.getElementById('lockSiteBtn')?.addEventListener('click', openMaintenanceOverlay);
document.getElementById('closeMaintenanceBtn')?.addEventListener('click', unlockMaintenanceOverlay);
document.addEventListener('keydown', (e) => {
    const ov = document.getElementById('maintenanceOverlay');
    if (ov?.classList.contains('open') && e.altKey && e.shiftKey && e.key.toLowerCase() === 'u') {
        e.preventDefault();
        unlockMaintenanceOverlay();
    }
});
