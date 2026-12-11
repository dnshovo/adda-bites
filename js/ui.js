/**
 * ADDA & BITES — Shared UI Helpers
 */
window.AddaUI = (function () {
  function formatPrice(amount) {
    const num = Number(amount) || 0;
    const sym = (window.AddaConfig && window.AddaConfig.currency) || "৳";
    return `${sym}${num.toLocaleString("en-US")}`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, type = "success") {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("is-visible"));
    setTimeout(() => {
      toast.classList.remove("is-visible");
      setTimeout(() => toast.remove(), 260);
    }, 3000);
  }

  function renderFoodCard(item, favorites = []) {
    const isFav = favorites.includes(item.id);
    const hasDiscount = item.originalPrice && item.originalPrice > item.price;
    return `
      <article class="food-card ${!item.isAvailable ? "is-unavailable" : ""}" data-id="${escapeHtml(item.id)}">
        <div class="food-card__media">
          <button type="button" class="food-card__img-btn" data-open-details="${escapeHtml(item.id)}" aria-label="View details for ${escapeHtml(item.name)}">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async" width="400" height="300">
          </button>
          ${item.badge ? `<span class="food-card__badge">${escapeHtml(item.badge)}</span>` : ""}
          <button type="button" class="food-card__fav ${isFav ? "is-active" : ""}" data-toggle-fav="${escapeHtml(item.id)}" aria-label="${isFav ? "Remove from favorites" : "Add to favorites"}" aria-pressed="${isFav}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="${isFav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.35-9.33-8.36C.7 9.25 2.4 5 6.4 5c2.2 0 3.7 1.2 5.6 3.1C13.9 6.2 15.4 5 17.6 5c4 0 5.7 4.25 3.73 7.64C19 16.65 12 21 12 21z"/></svg>
          </button>
        </div>
        <div class="food-card__body">
          <div class="food-card__tags">
            ${item.isVegetarian ? `<span class="diet-pill diet-pill--veg">Veg</span>` : ""}
            ${item.isSpicy ? `<span class="diet-pill diet-pill--spicy">Spicy</span>` : ""}
            <span class="availability-dot ${item.isAvailable ? "is-open" : "is-closed"}">${item.isAvailable ? "Available" : "Sold Out"}</span>
          </div>
          <h3 class="food-card__title">
            <button type="button" class="food-card__title-btn" data-open-details="${escapeHtml(item.id)}">${escapeHtml(item.name)}</button>
          </h3>
          <p class="food-card__desc">${escapeHtml(item.description)}</p>
          <div class="food-card__footer">
            <div class="food-card__price">
              <span class="price-current">${formatPrice(item.price)}</span>
              ${hasDiscount ? `<span class="price-original">${formatPrice(item.originalPrice)}</span>` : ""}
            </div>
            <div class="food-card__actions">
              <button type="button" class="btn btn--ghost btn--sm" data-open-details="${escapeHtml(item.id)}">Details</button>
              <button type="button" class="btn btn--primary btn--sm" data-quick-add="${escapeHtml(item.id)}" ${!item.isAvailable ? "disabled" : ""}>Add</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => observer.observe(el));
  }

  return {
    formatPrice,
    escapeHtml,
    showToast,
    renderFoodCard,
    initScrollReveal
  };
})();
