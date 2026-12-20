// Esküvő időpontja
const WEDDING_DATE = new Date("2027-08-21T16:30:00+02:00").getTime();

// Visszaszámláló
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

// Fejléc üveghatás görgetéskor
const siteHeader = document.getElementById("siteHeader");
window.addEventListener("scroll", () => {
  if (!siteHeader) return;
  siteHeader.classList.toggle("scrolled", window.scrollY > 12);
});

// Mobil hamburgermenü
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

if (menuToggle && mobileMenu) {
  const closeMenu = () => {
    menuToggle.classList.remove("open");
    mobileMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");
    menuToggle.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
  });

  document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}

// RSVP visszajelzés
const rsvpForm = document.getElementById("rsvp-form");
const rsvpStatus = document.getElementById("rsvp-status");

if (rsvpForm && rsvpStatus) {
  rsvpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(rsvpForm);
    const name = String(data.get("name") || "").trim();
    rsvpStatus.textContent = `Köszönjük, ${name}! Visszajelzésedet rögzítettük.`;
    rsvpForm.reset();
  });
}
