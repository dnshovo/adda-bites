/**
 * ADDA & BITES — Editorial Gallery & Fullscreen Lightbox
 */
document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("gallery-grid");
  const filterHost = document.getElementById("gallery-filters");
  if (!grid || !filterHost) return;

  let allImages = [];
  let filtered = [];
  let activeCat = "All";
  let currentIndex = 0;

  const CATEGORIES = ["All", "Food", "Interior", "Drinks", "Kitchen", "Dining Experience", "Events"];

  try {
    allImages = await window.AddaAPI.getGalleryImages();
  } catch (err) {
    grid.innerHTML = `<p class="error-note">Unable to load gallery images.</p>`;
    return;
  }

  function renderFilters() {
    filterHost.innerHTML = CATEGORIES.map(
      (cat) => `
      <button type="button" class="filter-tab ${activeCat === cat ? "is-active" : ""}" data-gal-cat="${cat}">
        ${cat}
      </button>
    `
    ).join("");
  }

  function renderGrid() {
    const esc = window.AddaUI.escapeHtml;
    filtered = activeCat === "All" ? allImages : allImages.filter((img) => img.category === activeCat);
    grid.innerHTML = filtered
      .map(
        (img, idx) => `
        <figure class="gallery-tile ${img.tall ? "is-tall" : ""}">
          <button type="button" class="gallery-tile__btn" data-lightbox-idx="${idx}" aria-label="Open ${esc(img.title)} in lightbox">
            <img src="${esc(img.image)}" alt="${esc(img.title)}" loading="lazy" decoding="async" width="800" height="600">
            <figcaption class="gallery-tile__cap">
              <span>${esc(img.category)}</span>
              <strong>${esc(img.title)}</strong>
            </figcaption>
          </button>
        </figure>
      `
      )
      .join("");
  }

  // Lightbox
  const lightbox = document.getElementById("gallery-lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbTitle = document.getElementById("lightbox-title");
  const lbCap = document.getElementById("lightbox-caption");
  const lbCounter = document.getElementById("lightbox-counter");

  function openLightbox(idx) {
    if (!lightbox || !filtered.length) return;
    currentIndex = (idx + filtered.length) % filtered.length;
    const item = filtered[currentIndex];
    lbImg.src = item.image;
    lbImg.alt = item.title;
    lbTitle.textContent = item.title;
    lbCap.textContent = item.caption;
    lbCounter.textContent = `${currentIndex + 1} / ${filtered.length}`;
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
  }

  filterHost.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-gal-cat]");
    if (!btn) return;
    activeCat = btn.dataset.galCat;
    renderFilters();
    renderGrid();
  });

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lightbox-idx]");
    if (!btn) return;
    openLightbox(Number(btn.dataset.lightboxIdx));
  });

  document.getElementById("lightbox-prev")?.addEventListener("click", () => openLightbox(currentIndex - 1));
  document.getElementById("lightbox-next")?.addEventListener("click", () => openLightbox(currentIndex + 1));
  document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(currentIndex - 1);
    if (e.key === "ArrowRight") openLightbox(currentIndex + 1);
  });

  renderFilters();
  renderGrid();
});
