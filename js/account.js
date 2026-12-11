/**
 * ADDA & BITES — Demo Customer Account Interface (Ready for Supabase Auth)
 */
document.addEventListener("DOMContentLoaded", async () => {
  const authSection = document.getElementById("account-auth-section");
  const profileSection = document.getElementById("account-profile-section");
  if (!authSection || !profileSection) return;

  const signInForm = document.getElementById("demo-signin-form");
  const signUpForm = document.getElementById("demo-signup-form");
  const tabSignIn = document.getElementById("tab-signin");
  const tabSignUp = document.getElementById("tab-signup");

  function switchAuthTab(mode) {
    const isSignIn = mode === "signin";
    tabSignIn?.classList.toggle("is-active", isSignIn);
    tabSignUp?.classList.toggle("is-active", !isSignIn);
    if (signInForm) signInForm.hidden = !isSignIn;
    if (signUpForm) signUpForm.hidden = isSignIn;
  }

  tabSignIn?.addEventListener("click", () => switchAuthTab("signin"));
  tabSignUp?.addEventListener("click", () => switchAuthTab("signup"));

  signInForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("signin-email").value.trim();
    const name = email.split("@")[0] || "Guest";
    window.AddaStorage.saveDemoUser({ name, email, phone: "+880 1700-000000" });
    window.AddaUI.showToast("Signed in to local profile");
    renderAccount();
  });

  signUpForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const phone = document.getElementById("signup-phone").value.trim();
    window.AddaStorage.saveDemoUser({ name, email, phone });
    window.AddaUI.showToast("Profile created locally");
    renderAccount();
  });

  async function renderAccount() {
    const user = window.AddaStorage.getDemoUser();
    const esc = window.AddaUI.escapeHtml;
    const fmt = window.AddaUI.formatPrice;

    authSection.hidden = Boolean(user);
    profileSection.hidden = !user;

    if (!user) return;

    document.getElementById("profile-user-name").textContent = user.name;
    document.getElementById("profile-user-email").textContent = user.email;
    document.getElementById("profile-user-phone").textContent = user.phone || "Not provided";

    // Orders
    const ordersHost = document.getElementById("account-orders-list");
    const orders = window.AddaStorage.getOrders();
    ordersHost.innerHTML = orders.length
      ? orders
          .map(
            (o) => `
          <div class="history-card">
            <div class="history-card__top">
              <strong>${esc(o.id)}</strong>
              <span class="demo-pill">${esc(o.status)}</span>
            </div>
            <p>${o.items.length} item(s) &bull; ${o.orderType === "delivery" ? "Delivery" : "Takeaway"} &bull; <strong>${fmt(o.totals.total)}</strong></p>
            <small>${new Date(o.createdAt).toLocaleString()}</small>
          </div>
        `
          )
          .join("")
      : `<p class="muted-note">No saved orders yet. Try placing one from the menu!</p>`;

    // Reservations
    const resHost = document.getElementById("account-reservations-list");
    const reservations = window.AddaStorage.getReservations();
    resHost.innerHTML = reservations.length
      ? reservations
          .map(
            (r) => `
          <div class="history-card">
            <div class="history-card__top">
              <strong>${esc(r.id)}</strong>
              <span class="demo-pill">${esc(r.status)}</span>
            </div>
            <p>${esc(r.date)} at ${esc(r.time)} &bull; ${r.guests} Guests &bull; ${esc(r.seating)}</p>
            <small>Occasion: ${esc(r.occasion)}</small>
          </div>
        `
          )
          .join("")
      : `<p class="muted-note">No saved reservations yet.</p>`;

    // Favorites
    const favHost = document.getElementById("account-favorites-grid");
    const favIds = window.AddaStorage.getFavorites();
    if (!favIds.length) {
      favHost.innerHTML = `<p class="muted-note">No favorite dishes saved yet. Tap the heart icon on any dish to save it.</p>`;
    } else {
      const items = await window.AddaAPI.getMenuItems();
      const favItems = items.filter((i) => favIds.includes(i.id));
      favHost.innerHTML = favItems.map((i) => window.AddaUI.renderFoodCard(i, favIds)).join("");
    }
  }

  document.getElementById("demo-signout-btn")?.addEventListener("click", () => {
    window.AddaStorage.clearDemoUser();
    window.AddaUI.showToast("Signed out");
    renderAccount();
  });

  window.addEventListener("adda:favorites-updated", renderAccount);
  renderAccount();
});
