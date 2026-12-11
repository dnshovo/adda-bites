/**
 * ADDA & BITES — Food Details & Customization Modal
 */
window.AddaFoodModal = (function () {
  let menuItemsCache = [];
  let lastFocused = null;

  async function getItems() {
    if (!menuItemsCache.length) {
      menuItemsCache = await window.AddaAPI.getMenuItems();
    }
    return menuItemsCache;
  }

  function ensureModal() {
    if (document.getElementById("food-details-modal")) return;
    const modal = document.createElement("div");
    modal.id = "food-details-modal";
    modal.className = "modal-overlay";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="modal-backdrop" data-close-modal></div>
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-food-title">
        <button type="button" class="icon-close-btn modal-close" data-close-modal aria-label="Close food details">&times;</button>
        <div class="modal-body" id="food-modal-content"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelectorAll("[data-close-modal]").forEach((el) => el.addEventListener("click", close));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) close();
    });
  }

  function close() {
    const modal = document.getElementById("food-details-modal");
    if (!modal || modal.hidden) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
    setTimeout(() => {
      modal.hidden = true;
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }, 200);
  }

  async function open(itemId) {
    const items = await getItems();
    const item = items.find((i) => i.id === itemId);
    if (!item) return;

    lastFocused = document.activeElement;
    ensureModal();

    const esc = window.AddaUI.escapeHtml;
    const fmt = window.AddaUI.formatPrice;
    const sizes = item.sizes && item.sizes.length ? item.sizes : [{ label: "Regular", priceDelta: 0 }];
    const addOns = item.addOns || [];

    const content = document.getElementById("food-modal-content");
    content.innerHTML = `
      <div class="food-modal-grid">
        <div class="food-modal__media">
          <img src="${esc(item.image)}" alt="${esc(item.name)}">
          ${item.badge ? `<span class="food-card__badge">${esc(item.badge)}</span>` : ""}
        </div>
        <div class="food-modal__info">
          <div class="food-card__tags">
            ${item.isVegetarian ? `<span class="diet-pill diet-pill--veg">Vegetarian</span>` : ""}
            ${item.isSpicy ? `<span class="diet-pill diet-pill--spicy">Spicy</span>` : ""}
            <span class="prep-pill">Prep: ${esc(item.preparationTime)}</span>
          </div>
          <h2 id="modal-food-title">${esc(item.name)}</h2>
          <p class="food-modal__desc">${esc(item.description)}</p>

          <div class="food-modal__meta">
            <div><strong>Ingredients:</strong> ${esc((item.ingredients || []).join(", "))}</div>
            <div><strong>Allergens:</strong> ${esc((item.allergens && item.allergens.length) ? item.allergens.join(", ") : "None listed")}</div>
          </div>

          <div class="food-modal__group">
            <label class="group-label">Portion / Size</label>
            <div class="option-pills" id="modal-size-options">
              ${sizes
                .map(
                  (s, idx) => `
                  <label class="option-pill">
                    <input type="radio" name="food-size" value="${idx}" ${idx === 0 ? "checked" : ""}>
                    <span>${esc(s.label)} ${s.priceDelta !== 0 ? `(${s.priceDelta > 0 ? "+" : ""}${fmt(s.priceDelta)})` : ""}</span>
                  </label>
                `
                )
                .join("")}
            </div>
          </div>

          ${
            addOns.length
              ? `
              <div class="food-modal__group">
                <label class="group-label">Customizations &amp; Add-Ons</label>
                <div class="addon-checks" id="modal-addon-options">
                  ${addOns
                    .map(
                      (a) => `
                      <label class="addon-check">
                        <input type="checkbox" value="${esc(a.id)}" data-price="${a.price}" data-name="${esc(a.name)}">
                        <span>${esc(a.name)}</span>
                        <em>${a.price > 0 ? `+${fmt(a.price)}` : "Free"}</em>
                      </label>
                    `
                    )
                    .join("")}
                </div>
              </div>
            `
              : ""
          }

          <div class="food-modal__group">
            <label class="group-label" for="modal-instructions">Special Instructions</label>
            <textarea id="modal-instructions" rows="2" placeholder="e.g., less oil, extra napkins, cut in halves..."></textarea>
          </div>

          <div class="food-modal__bottom">
            <div class="qty-stepper qty-stepper--lg">
              <button type="button" id="modal-qty-minus" aria-label="Decrease quantity">-</button>
              <span id="modal-qty-val">1</span>
              <button type="button" id="modal-qty-plus" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="btn btn--primary btn--lg" id="modal-add-btn" ${!item.isAvailable ? "disabled" : ""}>
              Add to Cart — <span id="modal-total-price">${fmt(item.price)}</span>
            </button>
          </div>
        </div>
      </div>
    `;

    let qty = 1;
    const qtyEl = document.getElementById("modal-qty-val");
    const totalEl = document.getElementById("modal-total-price");

    function getUnitPrice() {
      const selectedSizeIdx = Number(content.querySelector('input[name="food-size"]:checked')?.value || 0);
      const sizeDelta = sizes[selectedSizeIdx]?.priceDelta || 0;
      const checkedAddOns = Array.from(content.querySelectorAll('#modal-addon-options input:checked'));
      const addOnTotal = checkedAddOns.reduce((sum, el) => sum + Number(el.dataset.price || 0), 0);
      return Math.max(0, item.price + sizeDelta + addOnTotal);
    }

    function updateTotal() {
      qtyEl.textContent = String(qty);
      totalEl.textContent = fmt(getUnitPrice() * qty);
    }

    content.querySelectorAll('input[name="food-size"], #modal-addon-options input').forEach((inp) => {
      inp.addEventListener("change", updateTotal);
    });
    document.getElementById("modal-qty-minus").addEventListener("click", () => {
      if (qty > 1) {
        qty -= 1;
        updateTotal();
      }
    });
    document.getElementById("modal-qty-plus").addEventListener("click", () => {
      qty += 1;
      updateTotal();
    });

    document.getElementById("modal-add-btn").addEventListener("click", () => {
      const selectedSizeIdx = Number(content.querySelector('input[name="food-size"]:checked')?.value || 0);
      const sizeObj = sizes[selectedSizeIdx];
      const chosenAddOns = Array.from(content.querySelectorAll('#modal-addon-options input:checked')).map((el) => ({
        id: el.value,
        name: el.dataset.name,
        price: Number(el.dataset.price || 0)
      }));
      const instructions = document.getElementById("modal-instructions").value;

      window.AddaCart.addItem({
        itemId: item.id,
        name: item.name,
        image: item.image,
        sizeLabel: sizeObj ? sizeObj.label : "",
        addOns: chosenAddOns,
        instructions,
        unitPrice: getUnitPrice(),
        quantity: qty
      });
      close();
    });

    const modal = document.getElementById("food-details-modal");
    modal.hidden = false;
    requestAnimationFrame(() => {
      modal.classList.add("is-open");
      modal.querySelector(".modal-close")?.focus();
    });
    document.body.classList.add("no-scroll");
  }

  function bindDelegation() {
    document.addEventListener("click", async (e) => {
      const detailsTrigger = e.target.closest("[data-open-details]");
      if (detailsTrigger) {
        await open(detailsTrigger.dataset.openDetails);
        return;
      }

      const quickAdd = e.target.closest("[data-quick-add]");
      if (quickAdd) {
        const items = await getItems();
        const item = items.find((i) => i.id === quickAdd.dataset.quickAdd);
        if (!item || !item.isAvailable) return;
        const defaultSize = item.sizes && item.sizes[0] ? item.sizes[0].label : "";
        window.AddaCart.addItem({
          itemId: item.id,
          name: item.name,
          image: item.image,
          sizeLabel: defaultSize,
          addOns: [],
          instructions: "",
          unitPrice: item.price,
          quantity: 1
        });
        return;
      }

      const favBtn = e.target.closest("[data-toggle-fav]");
      if (favBtn) {
        const id = favBtn.dataset.toggleFav;
        let favs = window.AddaStorage.getFavorites();
        const exists = favs.includes(id);
        favs = exists ? favs.filter((f) => f !== id) : [...favs, id];
        window.AddaStorage.saveFavorites(favs);
        favBtn.classList.toggle("is-active", !exists);
        favBtn.setAttribute("aria-pressed", String(!exists));
        const svg = favBtn.querySelector("svg");
        if (svg) svg.setAttribute("fill", !exists ? "currentColor" : "none");
        window.AddaUI.showToast(exists ? "Removed from favorites" : "Saved to favorites");
        window.dispatchEvent(new CustomEvent("adda:favorites-updated"));
      }
    });
  }

  return { open, close, bindDelegation };
})();
