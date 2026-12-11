/**
 * ADDA & BITES — Frontend-Only Demo Checkout
 */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("checkout-form");
  const summaryHost = document.getElementById("checkout-summary");
  const deliveryFields = document.getElementById("delivery-fields");
  const paymentSelect = document.getElementById("payment-method");
  const confirmationHost = document.getElementById("checkout-confirmation");
  const checkoutLayout = document.getElementById("checkout-layout");
  if (!form || !summaryHost) return;

  function getOrderType() {
    return form.querySelector('input[name="orderType"]:checked')?.value || "delivery";
  }

  function syncOrderTypeUI() {
    const type = getOrderType();
    const isDelivery = type === "delivery";
    if (deliveryFields) deliveryFields.hidden = !isDelivery;

    const addr = document.getElementById("delivery-address");
    const area = document.getElementById("delivery-area");
    if (addr) addr.required = isDelivery;
    if (area) area.required = isDelivery;

    if (paymentSelect) {
      paymentSelect.innerHTML = isDelivery
        ? `<option value="Cash on Delivery">Cash on Delivery</option>`
        : `<option value="Cash on Pickup">Cash on Pickup</option>`;
    }
    renderSummary();
  }

  function renderSummary() {
    const cart = window.AddaCart.getCart();
    const fmt = window.AddaUI.formatPrice;
    const esc = window.AddaUI.escapeHtml;
    const totals = window.AddaCart.computeTotals(getOrderType());

    if (!cart.length) {
      summaryHost.innerHTML = `
        <div class="empty-state">
          <h3>Your cart is empty</h3>
          <p>Add dishes from the menu before proceeding to checkout.</p>
          <a href="menu.html" class="btn btn--primary">Explore Menu</a>
        </div>
      `;
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = false;

    summaryHost.innerHTML = `
      <h3>Order Summary</h3>
      <div class="checkout-items">
        ${cart
          .map(
            (c) => `
            <div class="checkout-item-row">
              <div>
                <strong>${c.quantity} &times; ${esc(c.name)}</strong>
                ${c.sizeLabel ? `<small>${esc(c.sizeLabel)}</small>` : ""}
              </div>
              <span>${fmt(c.unitPrice * c.quantity)}</span>
            </div>
          `
          )
          .join("")}
      </div>

      <form class="coupon-form" id="checkout-coupon-form">
        <input type="text" id="checkout-coupon-input" placeholder="Promo code (ADDA10 / STUDENT15)" value="${totals.coupon ? esc(totals.coupon.code) : ""}" aria-label="Promo code">
        ${
          totals.coupon
            ? `<button type="button" class="btn btn--ghost btn--sm" id="checkout-coupon-remove">Remove</button>`
            : `<button type="submit" class="btn btn--secondary btn--sm">Apply</button>`
        }
      </form>
      <p class="coupon-feedback" id="checkout-coupon-msg"></p>

      <div class="cart-summary-rows">
        <div><span>Subtotal</span><span>${fmt(totals.subtotal)}</span></div>
        ${totals.discount > 0 ? `<div class="is-discount"><span>Discount (${esc(totals.coupon.code)})</span><span>-${fmt(totals.discount)}</span></div>` : ""}
        <div><span>Delivery Charge</span><span>${totals.deliveryFee === 0 ? "Free" : fmt(totals.deliveryFee)}</span></div>
        <div class="is-total"><span>Total Payable</span><span>${fmt(totals.total)}</span></div>
      </div>
    `;

    document.getElementById("checkout-coupon-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const code = document.getElementById("checkout-coupon-input").value;
      const res = await window.AddaCart.applyCoupon(code);
      const msg = document.getElementById("checkout-coupon-msg");
      if (msg) {
        msg.textContent = res.message;
        msg.className = `coupon-feedback ${res.ok ? "is-ok" : "is-err"}`;
      }
    });
    document.getElementById("checkout-coupon-remove")?.addEventListener("click", () => {
      window.AddaCart.removeCoupon();
    });
  }

  form.querySelectorAll('input[name="orderType"]').forEach((r) => {
    r.addEventListener("change", syncOrderTypeUI);
  });

  window.addEventListener("adda:cart-updated", renderSummary);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cart = window.AddaCart.getCart();
    if (!cart.length) {
      window.AddaUI.showToast("Your cart is empty", "error");
      return;
    }
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const orderType = getOrderType();
    const totals = window.AddaCart.computeTotals(orderType);

    const payload = {
      customer: {
        name: document.getElementById("cust-name").value.trim(),
        phone: document.getElementById("cust-phone").value.trim(),
        email: document.getElementById("cust-email").value.trim()
      },
      orderType,
      delivery:
        orderType === "delivery"
          ? {
              address: document.getElementById("delivery-address").value.trim(),
              area: document.getElementById("delivery-area").value,
              instructions: document.getElementById("delivery-notes").value.trim()
            }
          : null,
      paymentMethod: paymentSelect.value,
      items: cart,
      totals
    };

    const saved = await window.AddaAPI.createOrder(payload);
    window.AddaCart.clearCart(true);

    if (checkoutLayout) checkoutLayout.hidden = true;
    if (confirmationHost) {
      const fmt = window.AddaUI.formatPrice;
      const esc = window.AddaUI.escapeHtml;
      confirmationHost.hidden = false;
      confirmationHost.innerHTML = `
        <div class="demo-confirm-card">
          <h2>Order Preview Saved Locally</h2>
          <p class="confirm-id">Reference ID: <strong>${esc(saved.id)}</strong></p>
          <p class="confirm-disclaimer">Note: This order preview was saved locally in your browser and has <strong>not</strong> been sent to a real restaurant. No payment was processed.</p>
          <div class="confirm-details">
            <div><span>Customer</span><strong>${esc(saved.customer.name)} (${esc(saved.customer.phone)})</strong></div>
            <div><span>Order Type</span><strong>${saved.orderType === "delivery" ? "Home Delivery" : "Takeaway"}</strong></div>
            <div><span>Payment</span><strong>${esc(saved.paymentMethod)}</strong></div>
            <div><span>Total Payable</span><strong>${fmt(saved.totals.total)}</strong></div>
          </div>
          <div class="confirm-actions">
            <a href="menu.html" class="btn btn--primary">Order More Food</a>
            <a href="account.html" class="btn btn--secondary">View Order History</a>
          </div>
        </div>
      `;
    }
  });

  syncOrderTypeUI();
});
