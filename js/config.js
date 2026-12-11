/**
 * ADDA & BITES — Central Configuration
 * Edit restaurant defaults, currency, delivery fee, and demo notices here.
 */
window.AddaConfig = {
  brandName: "ADDA & BITES",
  tagline: "Good Food. Great Adda.",
  currency: "৳",
  currencyCode: "BDT",
  demoMode: true,
  storagePrefix: "adda_bites_v1_",
  deliveryFee: 60,
  freeDeliveryThreshold: 1200,
  openingHours: {
    open: "11:00",
    close: "23:30",
    display: "Daily: 11:00 AM – 11:30 PM"
  },
  contact: {
    address: "House 24, Road 11, Banani, Dhaka 1213",
    phone: "+880 1700-000123",
    email: "hello@addaandbites.com"
  },
  dataPaths: {
    restaurant: "data/restaurant.json",
    categories: "data/categories.json",
    menuItems: "data/menu-items.json",
    offers: "data/offers.json",
    gallery: "data/gallery.json"
  }
};
