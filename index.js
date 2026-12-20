const WEDDING_DATE = new Date("2027-08-21T16:30:00+02:00").getTime();

function updateCountdown() {
  const el = document.getElementById("countdown");
  if (!el) return;

  const diff = Math.max(0, WEDDING_DATE - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);

  el.innerHTML = `
    <div class="countdown-box"><strong>${days}</strong><span>nap</span></div>
    <div class="countdown-box"><strong>${hours}</strong><span>óra</span></div>
    <div class="countdown-box"><strong>${minutes}</strong><span>perc</span></div>
  `;
}

updateCountdown();
setInterval(updateCountdown, 60000);

const form = document.getElementById("rsvp-form");
const statusEl = document.getElementById("rsvp-status");

if (form && statusEl) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    statusEl.textContent = `Köszönjük, ${name}! Visszajelzésedet rögzítettük.`;
    form.reset();
  });
}
