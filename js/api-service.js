/**
 * ADDA & BITES — Backend-Ready API Service Layer
 * Currently reads local JSON files and persists demo records in localStorage.
 * Replace these async methods with Supabase or REST API calls without changing UI modules.
 */
window.AddaAPI = (function () {
  const cache = {};

  async function fetchJson(path) {
    if (cache[path]) return cache[path];
    const res = await fetch(path);
    if (!res.ok) {
      throw new Error(`Failed to load ${path} (${res.status})`);
    }
    const data = await res.json();
    cache[path] = data;
    return data;
  }

  return {
    async getRestaurantInfo() {
      return fetchJson(window.AddaConfig.dataPaths.restaurant);
    },
    async getCategories() {
      return fetchJson(window.AddaConfig.dataPaths.categories);
    },
    async getMenuItems() {
      return fetchJson(window.AddaConfig.dataPaths.menuItems);
    },
    async getOffers() {
      return fetchJson(window.AddaConfig.dataPaths.offers);
    },
    async getGalleryImages() {
      return fetchJson(window.AddaConfig.dataPaths.gallery);
    },
    async createOrder(orderPayload) {
      const order = {
        ...orderPayload,
        id: window.AddaStorage.generateId("ORD"),
        status: "Saved Locally",
        isDemo: true,
        createdAt: new Date().toISOString()
      };
      return window.AddaStorage.saveOrder(order);
    },
    async createReservation(reservationPayload) {
      const reservation = {
        ...reservationPayload,
        id: window.AddaStorage.generateId("RES"),
        status: "Saved Locally",
        isDemo: true,
        createdAt: new Date().toISOString()
      };
      return window.AddaStorage.saveReservation(reservation);
    },
    async submitContactMessage(messagePayload) {
      const message = {
        ...messagePayload,
        id: window.AddaStorage.generateId("MSG"),
        isDemo: true,
        createdAt: new Date().toISOString()
      };
      return window.AddaStorage.saveContactMessage(message);
    }
  };
})();
