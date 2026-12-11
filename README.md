# ADDA & BITES — Modern Multi-Cuisine Restaurant Website

**Tagline:** *Good Food. Great Adda.*

ADDA & BITES is a responsive, frontend-only restaurant website inspired by Bangladesh's vibrant adda culture, casual dining, student hangouts, and family gatherings. Built with **HTML5**, **CSS3**, **Vanilla JavaScript**, and a backend-ready JSON + API service architecture.

---

## Features

- **Editorial Homepage (`index.html`):** Split hero, restaurant highlights, visual food categories, 6 signature dishes, Adda Combo spotlight, brand story, dining experience, sample testimonial carousel, and reservation CTA.
- **Complete Menu (`menu.html`):** 36+ dishes across 9 categories with category tabs, live search, price/name sorting, Vegetarian & Spicy filters, item count, and clear filters.
- **Food Details & Customization (`js/food-details.js`):** Modal with ingredients, sample allergens, prep time, portion sizes, add-ons, special instructions, and dynamic price calculation.
- **Sliding Shopping Cart (`js/cart.js`):** Add/remove items, quantity steppers, customization-aware line items, promo code validation (`ADDA10`, `STUDENT15`, `WEEKEND20`), delivery calculation, and `localStorage` persistence.
- **Demo Checkout (`checkout.html`):** Home Delivery vs. Takeaway toggle, conditional Dhaka delivery fields, Cash on Delivery / Cash on Pickup, form validation, and unique demo order ID confirmation.
- **Demo Table Reservation (`reservation.html`):** Past-date prevention, opening hours validation (`11:00`–`23:30`), guest count validation (`1`–`20`), seating & occasion options, and unique demo reservation ID.
- **Offers (`offers.html`), Gallery (`gallery.html` with masonry + fullscreen keyboard lightbox), About Us (`about.html`), Contact (`contact.html`), and Demo Account (`account.html`).**

---

## Running Locally & Deploying to Netlify

### Local Development Server
```bash
py -m http.server 8082
```
Open `http://localhost:8082` in your browser.

### Deploy to Netlify
All paths are relative and zero build tools or backend servers are required. Drag and drop the project folder onto Netlify Drop or connect your Git repository with publish directory `.`.

---

## Customization Guide

- **Edit Restaurant Info & Coupons:** Update `data/restaurant.json` and `js/config.js`.
- **Edit Menu Items & Prices (৳ BDT):** Edit `data/menu-items.json` (each item has `id`, `categoryId`, `name`, `description`, `price`, `originalPrice`, `image`, `ingredients`, `allergens`, `preparationTime`, `isVegetarian`, `isSpicy`, `isAvailable`, `isFeatured`, `sizes`, `addOns`).
- **Add New Dishes:** Append an object to `data/menu-items.json` using the same schema.
- **Customize Colors & Typography:** Edit CSS custom properties at the top of `css/style.css` (`--terracotta`, `--forest`, `--cream`, `--mustard`, `--charcoal`, `--white`, `--font-display`, `--font-body`).
- **Replace Images:** See `IMAGE-GUIDE.md` for filenames, dimensions, and which fallback SVGs can be swapped for photographs.

---

## Frontend-Only Limitations & Testing Status

- All orders, reservations, contact messages, customer profiles, reviews, and Dhaka addresses are **frontend demonstration data** stored locally in `localStorage` (`adda_bites_v1_*`). No real payments or restaurant transmissions occur.
- Verified HTTP `200 OK` serving across all HTML, CSS, JS, JSON, and local image assets on `http://localhost:8082`.
