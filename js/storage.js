/**
 * ADDA & BITES — LocalStorage Wrapper
 * Stores temporary frontend demo data (cart, favorites, demo orders, demo reservations, demo profile).
 * Never stores real passwords or payment details.
 */
window.AddaStorage = (function () {
  const prefix = (window.AddaConfig && window.AddaConfig.storagePrefix) || "adda_bites_v1_";

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(prefix + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function remove(key) {
    try {
      localStorage.removeItem(prefix + key);
    } catch (e) {
      // ignore storage errors
    }
  }

  function generateId(tag) {
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    const stamp = Date.now().toString().slice(-4);
    return `${tag}-${stamp}${rand}`;
  }

  return {
    getCart: () => read("cart", []),
    saveCart: (cart) => write("cart", cart),
    getAppliedCoupon: () => read("coupon", null),
    saveAppliedCoupon: (coupon) => write("coupon", coupon),
    clearAppliedCoupon: () => remove("coupon"),
    getFavorites: () => read("favorites", []),
    saveFavorites: (favs) => write("favorites", favs),
    getOrders: () => read("orders", []),
    saveOrder: (order) => {
      const orders = read("orders", []);
      orders.unshift(order);
      write("orders", orders);
      return order;
    },
    getReservations: () => read("reservations", []),
    saveReservation: (res) => {
      const list = read("reservations", []);
      list.unshift(res);
      write("reservations", list);
      return res;
    },
    getContactMessages: () => read("messages", []),
    saveContactMessage: (msg) => {
      const list = read("messages", []);
      list.unshift(msg);
      write("messages", list);
      return msg;
    },
    getDemoUser: () => read("demo_user", null),
    saveDemoUser: (user) => write("demo_user", user),
    clearDemoUser: () => remove("demo_user"),
    generateId
  };
})();
