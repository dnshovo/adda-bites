/**
 * ADDA & BITES — Offers & Promo Codes
 */
document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("offers-grid");
  if (!grid) return;

  try {
    const offers = await window.AddaAPI.getOffers();
    const esc = window.AddaUI.escapeHtml;
    grid.innerHTML = offers
      .map(
        (offer, idx) => `
        <article class="offer-card ${idx === 0 ? "offer-card--featured" : ""}">
          <div class="offer-card__media">
            <img src="${esc(offer.image)}" alt="${esc(offer.title)}" loading="lazy">
            <span class="offer-card__badge">${esc(offer.badge)}</span>
          </div>
          <div class="offer-card__body">
            <span class="offer-card__validity">${esc(offer.validity)}</span>
            <h3>${esc(offer.title)}</h3>
            <p class="offer-card__highlight">${esc(offer.discountText)}</p>
            <p>${esc(offer.description)}</p>
            <p class="offer-card__terms"><strong>Terms:</strong> ${esc(offer.terms)}</p>
            <div class="offer-card__actions">
              ${
                offer.couponCode
                  ? `<button type="button" class="btn btn--secondary btn--sm" data-apply-offer="${esc(offer.couponCode)}">Apply Code: ${esc(offer.couponCode)}</button>`
                  : ""
              }
              <a href="menu.html?category=${encodeURIComponent(offer.targetCategory)}" class="btn btn--primary btn--sm">Order Now</a>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    grid.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-apply-offer]");
      if (!btn) return;
      const code = btn.dataset.applyOffer;
      const res = await window.AddaCart.applyCoupon(code);
      if (res.ok) {
        window.AddaUI.showToast(res.message);
      } else {
        // Save code or inform user about minimum order
        window.AddaUI.showToast(`${code}: ${res.message}`, "info");
      }
    });
  } catch (err) {
    grid.innerHTML = `<p class="error-note">Unable to load promotional offers.</p>`;
  }
});
