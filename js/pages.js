/* ==========================================================================
   Glen's Bakehouse — Subpage Interactions (Menu Filters, Gallery Lightbox, Contact Form)
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Interactive Menu Filtering & Service Mode Toggle (pages/menu.html)
     ------------------------------------------------------------------------ */
  function initMenuPage() {
    const menuRoot = document.querySelector('[data-page="menu"]');
    if (!menuRoot) return;

    const tabs = menuRoot.querySelectorAll('[data-menu="tab"]');
    const categories = menuRoot.querySelectorAll('[data-menu="category"]');
    const searchInput = menuRoot.querySelector('[data-menu="search"]');
    const serviceRadios = menuRoot.querySelectorAll('[name="service"]');
    const serviceNote = menuRoot.querySelector('[data-menu="service-note"]');
    const emptyState = menuRoot.querySelector('[data-menu="empty"]');

    let activeCategory = "all";
    let searchQuery = "";

    const serviceNotes = {
      dine_in: "Freshly plated at our Bannerghatta Road café · Open daily 9:00 AM – 12:30 AM",
      takeaway: "Packed fresh in signature cake & pastry boxes at the counter · Zero wait pre-call",
      delivery: "Available across Arekere, JP Nagar & Bannerghatta Road via Swiggy, Zomato & direct order",
    };

    function applyFilter() {
      let visibleCount = 0;

      categories.forEach((cat) => {
        const catId = cat.getAttribute("data-category-id");
        const matchesCat = activeCategory === "all" || activeCategory === catId;
        const items = cat.querySelectorAll(".c-menu-item");
        let catVisibleItems = 0;

        items.forEach((item) => {
          const text = item.textContent.toLowerCase();
          const matchesQuery = !searchQuery || text.includes(searchQuery);
          const show = matchesCat && matchesQuery;
          item.style.display = show ? "" : "none";
          if (show) {
            catVisibleItems += 1;
            visibleCount += 1;
          }
        });

        cat.style.display = catVisibleItems > 0 ? "" : "none";
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeCategory = tab.getAttribute("data-category") || "all";
        tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        applyFilter();
      });
    }

    serviceRadios.forEach((radio) => {
      radio.addEventListener("change", () => {
        if (serviceNote && serviceNotes[radio.value]) {
          serviceNote.textContent = serviceNotes[radio.value];
        }
      });
    });

    applyFilter();
  }

  /* ------------------------------------------------------------------------
     2. Gallery Filter & Lightbox (pages/gallery.html)
     ------------------------------------------------------------------------ */
  function initGalleryPage() {
    const galleryRoot = document.querySelector('[data-page="gallery"]');
    if (!galleryRoot) return;

    const filterBtns = galleryRoot.querySelectorAll('[data-gallery="filter"]');
    const cards = Array.from(galleryRoot.querySelectorAll('[data-gallery="card"]'));
    const lightbox = document.querySelector('[data-gallery="lightbox"]');
    const lbImg = lightbox?.querySelector('[data-lightbox="img"]');
    const lbTitle = lightbox?.querySelector('[data-lightbox="title"]');
    const lbDesc = lightbox?.querySelector('[data-lightbox="desc"]');
    const lbClose = lightbox?.querySelector('[data-lightbox="close"]');
    const lbPrev = lightbox?.querySelector('[data-lightbox="prev"]');
    const lbNext = lightbox?.querySelector('[data-lightbox="next"]');

    let visibleCards = cards;
    let activeCardIndex = 0;

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter") || "all";
        filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));

        cards.forEach((card) => {
          const cat = card.getAttribute("data-category");
          const show = filter === "all" || cat === filter;
          card.style.display = show ? "" : "none";
        });
        visibleCards = cards.filter((c) => c.style.display !== "none");
      });
    });

    function openLightbox(index) {
      if (!lightbox || !visibleCards.length) return;
      activeCardIndex = ((index % visibleCards.length) + visibleCards.length) % visibleCards.length;
      const card = visibleCards[activeCardIndex];
      const img = card.querySelector("img");
      const title = card.querySelector('[data-card="title"]')?.textContent || "";
      const desc = card.querySelector('[data-card="desc"]')?.textContent || "";

      if (lbImg && img) {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
      }
      if (lbTitle) lbTitle.textContent = title;
      if (lbDesc) lbDesc.textContent = desc;

      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    cards.forEach((card) => {
      card.addEventListener("click", () => {
        const idx = visibleCards.indexOf(card);
        openLightbox(idx >= 0 ? idx : 0);
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", () => openLightbox(activeCardIndex - 1));
    if (lbNext) lbNext.addEventListener("click", () => openLightbox(activeCardIndex + 1));

    if (lightbox) {
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(activeCardIndex - 1);
      if (e.key === "ArrowRight") openLightbox(activeCardIndex + 1);
    });
  }

  /* ------------------------------------------------------------------------
     3. Contact & Custom Cake Inquiry Form (pages/contact.html)
     ------------------------------------------------------------------------ */
  function initContactPage() {
    const form = document.querySelector('[data-contact="form"]');
    const statusBox = document.querySelector('[data-contact="status"]');
    if (!form || !statusBox) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.querySelector('[name="name"]')?.value.trim();
      const phone = form.querySelector('[name="phone"]')?.value.trim();
      const topic = form.querySelector('[name="topic"]')?.value;
      const date = form.querySelector('[name="date"]')?.value;

      if (!name || !phone) {
        statusBox.textContent = "Please enter your name and phone number so our Bannerghatta Road team can reach you.";
        statusBox.classList.add("is-visible");
        return;
      }

      statusBox.textContent = `Thank you, ${name}. Your ${topic || "bakehouse"} inquiry${date ? " for " + date : ""} has been noted. Our Bannerghatta Road team will call ${phone} shortly, or visit us between 9:00 AM and 12:30 AM.`;
      statusBox.classList.add("is-visible");
      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMenuPage();
    initGalleryPage();
    initContactPage();
  });
})();
