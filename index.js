document.addEventListener("DOMContentLoaded", () => {
  const searchToggle = document.getElementById("searchToggle");
  const searchDrawer = document.getElementById("searchDrawer");
  const searchClose = document.getElementById("searchClose");
  const searchInput = document.getElementById("searchInput");
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navLinks = document.getElementById("navLinks");
  const bagBtn = document.getElementById("bagBtn");

  // Keresősáv nyitása / zárása
  searchToggle.addEventListener("click", () => {
    searchDrawer.classList.toggle("open");
    navLinks.classList.remove("open");
    if (searchDrawer.classList.contains("open")) {
      searchInput.focus();
    }
  });

  searchClose.addEventListener("click", () => {
    searchDrawer.classList.remove("open");
  });

  // Mobil menü nyitása / zárása
  hamburgerBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    searchDrawer.classList.remove("open");
  });

  // Escape gomb bezárja a paneleket
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      searchDrawer.classList.remove("open");
      navLinks.classList.remove("open");
    }
  });

  // Bevásárlótáska üzenet
  bagBtn.addEventListener("click", () => {
    alert("A bevásárlótáskád jelenleg üres.");
  });
});