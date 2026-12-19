document.addEventListener("DOMContentLoaded", () => {
  const products = {
    iphone18pro: {
      name: "iPhone 18 Pro",
      price: 549990,
      img: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1200&q=85",
      desc: "A20 Pro chip, változtatható rekesznyílású Pro kamerarendszer és egész napos üzemidő burgundi és gleccser színekben.",
      target: "#iphone18pro"
    },
    iphoneduo: {
      name: "iPhone Duo",
      price: 899990,
      img: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=1200&q=85",
      desc: "Az Apple első hajlítható iPhone készüléke. Ultra-vékony zsanér, két lenyűgöző OLED kijelző és kompromisszummentes sebesség.",
      target: "#iphoneduo"
    },
    iphoneair: {
      name: "iPhone Air",
      price: 449990,
      img: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1200&q=85",
      desc: "Elképesztően vékony és könnyű kialakítás, kifejezetten az Apple Intelligence funkciókra tervezve.",
      target: "#iphoneair"
    },
    ipad: {
      name: "iPad Air",
      price: 299990,
      img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1200&q=85",
      desc: "Liquid Retina kijelző, szupergyors teljesítmény és Apple Pencil támogatás munkához és kreativitáshoz.",
      target: "#ipad"
    },
    macbook: {
      name: "MacBook Pro",
      price: 799990,
      img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=85",
      desc: "Brutális számítási teljesítmény, lenyűgöző kijelző és akár 22 órás akkumulátor-üzemidő.",
      target: "#mac"
    },
    watch: {
      name: "Apple Watch",
      price: 189990,
      img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1200&q=85",
      desc: "Fejlett egészségügyi érzékelők, pontos edzéskövetés és folyamatos kapcsolat a csuklódon.",
      target: "#watch"
    },
    airpods: {
      name: "AirPods",
      price: 89990,
      img: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=1200&q=85",
      desc: "Kiváló hangzás, aktív zajszűrés és azonnali csatlakozás minden Apple eszközödhöz.",
      target: "#airpods"
    },
    tvplus: {
      name: "Apple TV+",
      price: 3990,
      img: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
      desc: "Díjnyertes Apple Originals filmek, sorozatok és dokumentumfilmek 4K HDR minőségben.",
      target: "#entertainment"
    },
    music: {
      name: "Apple Music",
      price: 2390,
      img: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80",
      desc: "Több mint 100 millió dal reklámmentesen, térbeli hangzással és veszteségmentes minőségben.",
      target: "#entertainment"
    }
  };

  let bag = [];
  let activeProductKey = null;

  const searchToggle = document.getElementById("searchToggle");
  const searchDrawer = document.getElementById("searchDrawer");
  const searchClose = document.getElementById("searchClose");
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");

  const bagBtn = document.getElementById("bagBtn");
  const bagDrawer = document.getElementById("bagDrawer");
  const bagClose = document.getElementById("bagClose");
  const bagItemsContainer = document.getElementById("bagItemsContainer");
  const bagBadge = document.getElementById("bagBadge");
  const bagFooter = document.getElementById("bagFooter");
  const bagTotal = document.getElementById("bagTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");

  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navLinks = document.getElementById("navLinks");

  const productModal = document.getElementById("productModal");
  const modalClose = document.getElementById("modalClose");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalImg = document.getElementById("modalImg");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalDesc = document.getElementById("modalDesc");
  const modalAddToBag = document.getElementById("modalAddToBag");
  const toast = document.getElementById("toast");

  function formatHUF(num) {
    return num.toLocaleString("hu-HU") + " Ft";
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2400);
  }

  function updateBagUI() {
    bagBadge.textContent = bag.length;
    bagBadge.classList.toggle("visible", bag.length > 0);

    if (bag.length === 0) {
      bagItemsContainer.innerHTML = '<p class="bag-empty">A bevásárlótáskád jelenleg üres.</p>';
      bagFooter.style.display = "none";
      return;
    }

    let total = 0;
    bagItemsContainer.innerHTML = bag
      .map((item, idx) => {
        total += item.price;
        return `
          <div class="bag-item">
            <div class="bag-item-info">
              <strong>${item.name}</strong>
              <span>${formatHUF(item.price)}</span>
            </div>
            <button class="bag-remove" data-remove="${idx}">Törlés</button>
          </div>
        `;
      })
      .join("");

    bagTotal.textContent = formatHUF(total);
    bagFooter.style.display = "block";

    bagItemsContainer.querySelectorAll(".bag-remove").forEach((btn) => {
      btn.addEventListener("click", () => {
        const index = Number(btn.dataset.remove);
        bag.splice(index, 1);
        updateBagUI();
      });
    });
  }

  function addToBag(key) {
    const product = products[key];
    if (!product) return;
    bag.push(product);
    updateBagUI();
    showToast(`${product.name} a bevásárlótáskába került.`);
  }

  function openModal(key) {
    const product = products[key];
    if (!product) return;
    activeProductKey = key;
    modalImg.src = product.img;
    modalImg.alt = product.name;
    modalTitle.textContent = product.name;
    modalPrice.textContent = formatHUF(product.price);
    modalDesc.textContent = product.desc;
    productModal.classList.add("open");
    productModal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    productModal.classList.remove("open");
    productModal.setAttribute("aria-hidden", "true");
  }

  // Keresés
  searchToggle.addEventListener("click", () => {
    searchDrawer.classList.toggle("open");
    bagDrawer.classList.remove("open");
    navLinks.classList.remove("open");
    if (searchDrawer.classList.contains("open")) {
      searchInput.focus();
    }
  });

  searchClose.addEventListener("click", () => searchDrawer.classList.remove("open"));

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    const matches = Object.values(products).filter((p) =>
      p.name.toLowerCase().includes(q)
    );
    if (matches.length === 0) {
      searchResults.innerHTML = "<p>Nincs találat erre a kifejezésre.</p>";
      return;
    }
    searchResults.innerHTML =
      `<p>${q ? "Találatok" : "Gyorshivatkozások"}</p>` +
      matches.map((m) => `<a href="${m.target}">${m.name} – ${formatHUF(m.price)}</a>`).join("");

    searchResults.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => searchDrawer.classList.remove("open"));
    });
  });

  // Bevásárlótáska
  bagBtn.addEventListener("click", () => {
    bagDrawer.classList.toggle("open");
    searchDrawer.classList.remove("open");
    navLinks.classList.remove("open");
  });

  bagClose.addEventListener("click", () => bagDrawer.classList.remove("open"));

  checkoutBtn.addEventListener("click", () => {
    showToast("Köszönjük! A rendelésed rögzítésre került (demó).");
    bag = [];
    updateBagUI();
    bagDrawer.classList.remove("open");
  });

  // Mobil menü
  hamburgerBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    searchDrawer.classList.remove("open");
    bagDrawer.classList.remove("open");
  });

  navLinks.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => navLinks.classList.remove("open"));
  });

  // Bővebben / Vásárlás gombok
  document.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      const key = btn.dataset.product;
      if (action === "learn") {
        openModal(key);
      } else if (action === "buy") {
        addToBag(key);
      }
    });
  });

  // Modal kezelés
  modalClose.addEventListener("click", closeModal);
  modalCloseBtn.addEventListener("click", closeModal);
  modalAddToBag.addEventListener("click", () => {
    if (activeProductKey) addToBag(activeProductKey);
    closeModal();
  });

  productModal.addEventListener("click", (e) => {
    if (e.target === productModal) closeModal();
  });

  // Escape gomb
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      searchDrawer.classList.remove("open");
      bagDrawer.classList.remove("open");
      navLinks.classList.remove("open");
      closeModal();
    }
  });
});
