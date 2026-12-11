/**
 * ADDA & BITES — Shopping Cart & Sliding Drawer
 */
window.AddaCart = (function () {
  let coupons = [];

  function getCart() {
    return window.AddaStorage.getCart();
  }

  function getCoupon() {
    return window.AddaStorage.getAppliedCoupon();
  }

  function computeTotals(orderType = "delivery") {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const coupon = getCoupon();
    let discount = 0;
    if (coupon && subtotal >= (coupon.minOrder || 0)) {
      if (coupon.type === "percent") {
        discount = Math.round((subtotal * coupon.value) / 100);
      } else {
        discount = Math.min(subtotal, coupon.value);
      }
    }
    const cfg = window.AddaConfig || { deliveryFee: 60, freeDeliveryThreshold: 1200 };
    const deliveryFee =
      orderType === "takeaway" || subtotal === 0 || subtotal >= cfg.freeDeliveryThreshold
        ? 0
        : cfg.deliveryFee;
    const total = Math.max(0, subtotal - discount + deliveryFee);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    return { subtotal, discount, deliveryFee, total, itemCount, coupon };
  }

  function makeSignature(itemId, sizeLabel, addOns, instructions) {
    const addOnIds = (addOns || []).map((a) => a.id).sort().join(",");
    const note = (instructions || "").trim().toLowerCase();
    return `${itemId}__${sizeLabel || "default"}__${addOnIds}__${note}`;
  }

  function addItem(payload) {
    const cart = getCart();
    const sig = makeSignature(payload.itemId, payload.sizeLabel, payload.addOns, payload.instructions);
    const existing = cart.find((c) => c.signature === sig);
    const qty = Math.max(1, Number(payload.quantity) || 1);

    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({
        cartItemId: window.AddaStorage.generateId("CI"),
        signature: sig,
        itemId: payload.itemId,
        name: payload.name,
        image: payload.image,
        sizeLabel: payload.sizeLabel || "",
        addOns: payload.addOns || [],
        instructions: (payload.instructions || "").trim(),
        unitPrice: Number(payload.unitPrice) || 0,
        quantity: qty
      });
    }
    window.AddaStorage.saveCart(cart);
    syncUI();
    window.AddaUI.showToast(`${payload.name} added to cart`);
  }

  function updateQuantity(cartItemId, delta) {
    const cart = getCart();
    const idx = cart.findIndex((c) => c.cartItemId === cartItemId);
    if (idx === -1) return;
    const nextQty = cart[idx].quantity + delta;
    if (nextQty <= 0) {
      cart.splice(idx, 1);
    } else {
      cart[idx].quantity = nextQty;
    }
    window.AddaStorage.saveCart(cart);
    syncUI();
  }

  function removeItem(cartItemId) {
    const cart = getCart().filter((c) => c.cartItemId !== cartItemId);
    window.AddaStorage.saveCart(cart);
    syncUI();
  }

  function clearCart(skipConfirm = false) {
    if (!skipConfirm && !window.confirm("Clear all items from your cart?")) return;
    window.AddaStorage.saveCart([]);
    window.AddaStorage.clearAppliedCoupon();
    syncUI();
  }

  async function applyCoupon(codeRaw) {
    const code = (codeRaw || "").trim().toUpperCase();
    if (!code) {
      return { ok: false, message: "Enter a coupon code." };
    }
    if (!coupons.length) {
      const info = await window.AddaAPI.getRestaurantInfo();
      coupons = info.coupons || [];
    }
    const found = coupons.find((c) => c.code === code);
    if (!found) {
      return { ok: false, message: "Invalid coupon code. Try ADDA10 or STUDENT15." };
    }
    const { subtotal } = computeTotals();
    if (subtotal < found.minOrder) {
      return {
        ok: false,
        message: `${found.code} requires a minimum order of ${window.AddaUI.formatPrice(found.minOrder)}.`
      };
    }
    window.AddaStorage.saveAppliedCoupon(found);
    syncUI();
    return { ok: true, message: `${found.code} applied: ${found.title}!` };
  }

  function removeCoupon() {
    window.AddaStorage.clearAppliedCoupon();
    syncUI();
  }

  function ensureDrawer() {
    if (document.getElementById("cart-drawer")) return;
    const wrapper = document.createElement("div");
    wrapper.id = "cart-drawer";
    wrapper.className = "cart-drawer";
    wrapper.hidden = true;
    wrapper.innerHTML = `
      <div class="cart-drawer__backdrop" data-close-cart></div>
      <aside class="cart-drawer__panel" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
        <div class="cart-drawer__head">
          <h2 id="cart-drawer-title">Your Cart</h2>
          <button type="button" class="icon-close-btn" data-close-cart aria-label="Close cart">&times;</button>
        </div>
        <div class="cart-drawer__body" id="cart-drawer-body"></div>
        <div class="cart-drawer__foot" id="cart-drawer-foot"></div>
      </aside>
    `;
    document.body.appendChild(wrapper);

    wrapper.querySelectorAll("[data-close-cart]").forEach((el) => {
      el.addEventListener("click", closeDrawer);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !wrapper.hidden) closeDrawer();
    });
  }

  function openDrawer() {
    ensureDrawer();
    renderDrawer();
    const drawer = document.getElementById("cart-drawer");
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add("is-open"));
    document.body.classList.add("no-scroll");
  }

  function closeDrawer() {
    const drawer = document.getElementById("cart-drawer");
    if (!drawer) return;
    drawer.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
    setTimeout(() => {
      drawer.hidden = true;
    }, 240);
  }

  function renderDrawer() {
    const body = document.getElementById("cart-drawer-body");
    const foot = document.getElementById("cart-drawer-foot");
    if (!body || !foot) return;

    const cart = getCart();
    const fmt = window.AddaUI.formatPrice;
    const esc = window.AddaUI.escapeHtml;

    if (!cart.length) {
      body.innerHTML = `
        <div class="cart-empty">
          <p class="cart-empty__title">Your table order is empty</p>
          <p class="cart-empty__sub">Explore our burgers, wood-fired pizza, pasta, and Adda Combos.</p>
          <a href="menu.html" class="btn btn--primary" data-close-cart>Browse Menu</a>
        </div>
      `;
      foot.innerHTML = "";
      return;
    }

    body.innerHTML = `
      <div class="cart-items-list">
        ${cart
          .map((item) => {
            const customParts = [];
            if (item.sizeLabel) customParts.push(item.sizeLabel);
            if (item.addOns && item.addOns.length) {
              customParts.push(item.addOns.map((a) => a.name).join(", "));
            }
            if (item.instructions) customParts.push(`Note: ${item.instructions}`);
            return `
              <div class="cart-item">
                <img src="${esc(item.image)}" alt="${esc(item.name)}" width="68" height="68">
                <div class="cart-item__info">
                  <h4>${esc(item.name)}</h4>
                  ${customParts.length ? `<p class="cart-item__custom">${esc(customParts.join(" • "))}</p>` : ""}
                  <div class="cart-item__controls">
                    <div class="qty-stepper">
                      <button type="button" data-qty-minus="${esc(item.cartItemId)}" aria-label="Decrease quantity">-</button>
                      <span>${item.quantity}</span>
                      <button type="button" data-qty-plus="${esc(item.cartItemId)}" aria-label="Increase quantity">+</button>
                    </div>
                    <strong class="cart-item__price">${fmt(item.unitPrice * item.quantity)}</strong>
                    <button type="button" class="cart-item__remove" data-remove-ci="${esc(item.cartItemId)}" aria-label="Remove item">Remove</button>
                  </div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    const totals = computeTotals("delivery");
    foot.innerHTML = `
      <form class="coupon-form" id="drawer-coupon-form">
        <input type="text" id="drawer-coupon-input" placeholder="Promo code (e.g. ADDA10)" value="${totals.coupon ? esc(totals.coupon.code) : ""}" aria-label="Coupon code">
        ${
          totals.coupon
            ? `<button type="button" class="btn btn--ghost btn--sm" id="drawer-coupon-remove">Remove</button>`
            : `<button type="submit" class="btn btn--secondary btn--sm">Apply</button>`
        }
      </form>
      <p class="coupon-feedback" id="drawer-coupon-msg"></p>
      <div class="cart-summary-rows">
        <div><span>Subtotal</span><span>${fmt(totals.subtotal)}</span></div>
        ${totals.discount > 0 ? `<div class="is-discount"><span>Discount (${esc(totals.coupon.code)})</span><span>-${fmt(totals.discount)}</span></div>` : ""}
        <div><span>Delivery (Free over ${fmt(window.AddaConfig.freeDeliveryThreshold)})</span><span>${totals.deliveryFee === 0 ? "Free" : fmt(totals.deliveryFee)}</span></div>
        <div class="is-total"><span>Total</span><span>${fmt(totals.total)}</span></div>
      </div>
      <div class="cart-foot-actions">
        <button type="button" class="btn btn--ghost btn--sm" id="drawer-clear-cart">Clear</button>
        <a href="checkout.html" class="btn btn--primary btn--block">Proceed to Checkout</a>
      </div>
    `;

    body.querySelectorAll("[data-qty-minus]").forEach((b) =>
      b.addEventListener("click", () => updateQuantity(b.dataset.qtyMinus, -1))
    );
    body.querySelectorAll("[data-qty-plus]").forEach((b) =>
      b.addEventListener("click", () => updateQuantity(b.dataset.qtyPlus, 1))
    );
    body.querySelectorAll("[data-remove-ci]").forEach((b) =>
      b.addEventListener("click", () => removeItem(b.dataset.removeCi))
    );

    const clearBtn = document.getElementById("drawer-clear-cart");
    if (clearBtn) clearBtn.addEventListener("click", () => clearCart(false));

    const couponForm = document.getElementById("drawer-coupon-form");
    const couponMsg = document.getElementById("drawer-coupon-msg");
    if (couponForm) {
      couponForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const code = document.getElementById("drawer-coupon-input").value;
        const res = await applyCoupon(code);
        if (couponMsg) {
          couponMsg.textContent = res.message;
          couponMsg.className = `coupon-feedback ${res.ok ? "is-ok" : "is-err"}`;
        }
      });
    }
    const removeCouponBtn = document.getElementById("drawer-coupon-remove");
    if (removeCouponBtn) removeCouponBtn.addEventListener("click", removeCoupon);
  }

  function syncUI() {
    const { itemCount } = computeTotals();
    const badge = document.getElementById("nav-cart-count");
    if (badge) badge.textContent = String(itemCount);

    const fab = document.getElementById("mobile-floating-cart");
    const fabCount = document.getElementById("fab-cart-count");
    if (fab && fabCount) {
      fabCount.textContent = String(itemCount);
      fab.hidden = itemCount === 0;
    }

    const drawer = document.getElementById("cart-drawer");
    if (drawer && !drawer.hidden) {
      renderDrawer();
    }
    window.dispatchEvent(new CustomEvent("adda:cart-updated"));
  }

  function init() {
    const openBtn = document.getElementById("open-cart-btn");
    if (openBtn) openBtn.addEventListener("click", openDrawer);
    syncUI();
  }

  return {
    init,
    openDrawer,
    closeDrawer,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    computeTotals,
    getCart
  };
})();
