# Backend Integration Guide (Supabase Ready)

ADDA & BITES separates UI rendering (`js/ui.js`, page scripts), state/storage (`js/storage.js`), and data fetching/mutations (`js/api-service.js`) so you can connect Supabase or a custom REST API without redesigning the frontend.

## 1. Suggested Database Tables

- **`categories`**: `id (text PK)`, `name`, `description`, `image_url`, `sort_order`
- **`menu_items`**: `id (text PK)`, `category_id (FK)`, `name`, `description`, `price_bdt`, `original_price_bdt`, `badge`, `image_url`, `ingredients (jsonb)`, `allergens (jsonb)`, `preparation_time`, `is_vegetarian`, `is_spicy`, `is_available`, `is_featured`, `sizes (jsonb)`, `add_ons (jsonb)`
- **`orders`**: `id (uuid PK)`, `user_id (uuid nullable)`, `customer_name`, `customer_phone`, `customer_email`, `order_type`, `delivery_address`, `delivery_area`, `payment_method`, `subtotal_bdt`, `discount_bdt`, `delivery_fee_bdt`, `total_bdt`, `coupon_code`, `status`, `created_at`
- **`order_items`**: `id (uuid PK)`, `order_id (FK)`, `menu_item_id (FK)`, `quantity`, `unit_price_bdt`, `size_label`, `add_ons (jsonb)`, `instructions`
- **`reservations`**: `id (uuid PK)`, `user_id (uuid nullable)`, `name`, `phone`, `email`, `reservation_date`, `reservation_time`, `guests`, `seating`, `occasion`, `requests`, `status`, `created_at`
- **`contact_messages`**: `id (uuid PK)`, `name`, `email`, `phone`, `subject`, `message`, `created_at`

## 2. Replacing `js/api-service.js`

Swap `fetchJson(...)` and `localStorage` calls in `js/api-service.js` with `supabase.from(...)` queries:
- `getMenuItems()` -> `supabase.from('menu_items').select('*')`
- `createOrder(payload)` -> call a **Supabase Edge Function** that recalculates prices and coupon discounts **server-side** before inserting into `orders` and `order_items` (never trust client-sent totals).

## 3. Security & Access Control

- Enable **Row Level Security (RLS)** on all tables.
- Public `SELECT` on `categories`, `menu_items`, `offers`, `gallery`.
- Authenticated `SELECT` on `orders` / `reservations` scoped to `auth.uid() = user_id`.
- Admin role policies for updating menu availability, prices, and order statuses in an admin dashboard.
- Replace `account.html` demo forms with `supabase.auth.signInWithPassword` / `signUp`.
