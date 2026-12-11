# ADDA & BITES — Image Asset Guide

All images are stored locally under `assets/images/` using relative paths.

## Cinematic & Studio Photographic Assets

| File Path | Purpose | Recommended Dimensions |
|---|---|---|
| `assets/images/cutouts/hero-grilled-steak-platter.jpg` | Hero centerpiece & Dish 03 (isolated on `#191917`) | 1200×1200 (1:1) |
| `assets/images/signature-dishes/dish-bbq-pizza-plate.jpg` | Dish 01 overhead plate & Ingredients centerpiece (`#191917` studio) | 1200×1200 (1:1) |
| `assets/images/ingredients/ing-garlic-cloves.jpg` | Floating garlic bulb & cloves (`#191917` studio) | 800×800 (1:1) |
| `assets/images/ingredients/ing-cherry-tomatoes.jpg` | Floating cherry tomatoes on vine (`#191917` studio) | 800×800 (1:1) |
| `assets/images/interior/cooking-flame-kitchen.jpg` | Editorial Story section & Gallery | 1600×1200 (4:3) |
| `assets/images/interior/adda-friends-dining.jpg` | Adda Experience section & Gallery | 1600×1200 (4:3) |
| `assets/images/interior/restaurant-interior-02.jpg` | Cinematic Reservation banner & Reservation sidebar | 1600×900 (16:9) |
| `assets/images/hero/hero-food-table.jpg` | Gallery spread | 1600×900 (16:9) |
| `assets/images/food/combos/adda-combo-banner.jpg` | Adda Combo inset & Offers | 1600×900 (16:9) |
| `assets/images/food/burgers/classic-chicken-burger.jpg` | Dish 02 & Menu card | 1200×900 (4:3) |
| `assets/images/food/pizza/bbq-chicken-pizza.jpg` | Menu card & Offers | 1200×900 (4:3) |
| `assets/images/food/starters/crispy-chicken-wings.jpg` | Dish 04 & Menu card | 1200×900 (4:3) |

## Optional Transparent PNG Cutouts (Not Yet Generated — Quota Reached)

Because image generation quota was reached after generating the 6 new studio photographs above, the following optional transparent PNG/WebP cutouts are documented for future drop-in replacement:

- `assets/images/ingredients/ing-rosemary-herbs.png` — Fresh rosemary & basil sprigs, transparent alpha PNG (`800×800`, overhead/macro)
- `assets/images/ingredients/ing-chili-peppers.png` — Fresh red & green chilies (naga/bird's eye), transparent alpha PNG (`800×800`)
- `assets/images/ingredients/ing-peppercorns-spices.png` — Crushed black peppercorns & sea salt crystals, transparent alpha PNG (`800×800`)
- `assets/images/signature-dishes/dish-peri-peri-plate.png` — Overhead circular plate of Peri-Peri Grilled Chicken, transparent alpha PNG (`1200×1200`)
- `assets/images/signature-dishes/dish-naga-pasta-plate.png` — Overhead circular bowl of Spicy Naga Pasta, transparent alpha PNG (`1200×1200`)
- `assets/images/signature-dishes/dish-smoky-burger-plate.png` — Overhead circular plate of Smoky Beef Burger, transparent alpha PNG (`1200×1200`)

## Local Fallback SVG Assets (Menu & Team)

Clean local SVG fallback graphics (`800×600`, `4:3`) remain in place for remaining menu items and sample team profiles so zero broken images occur:

- `assets/images/food/burgers/`: `smoky-beef-burger.svg`, `crispy-chicken-burger.svg`, `double-cheese-beef-burger.svg`
- `assets/images/food/pizza/`: `meat-lovers-pizza.svg`, `four-cheese-pizza.svg`, `spicy-chicken-pizza.svg`
- `assets/images/food/pasta/`: `creamy-chicken-pasta.svg`, `spicy-naga-pasta.svg`, `baked-cheese-pasta.svg`, `mushroom-cream-pasta.svg`
- `assets/images/food/rice/`: `chicken-fried-rice-platter.svg`, `bbq-chicken-rice-bowl.svg`, `beef-teriyaki-rice-bowl.svg`, `mixed-fried-rice-platter.svg`
- `assets/images/food/starters/`: `loaded-french-fries.svg`, `chicken-cheese-nachos.svg`, `chicken-strips.svg`
- `assets/images/food/grill/`: `peri-peri-grilled-chicken.svg`, `smoky-bbq-chicken.svg`, `grilled-beef-steak.svg`, `mixed-grill-platter.svg`
- `assets/images/food/desserts/`: `chocolate-brownie.svg`, `chocolate-lava-cake.svg`, `classic-cheesecake.svg`, `ice-cream-sundae.svg`
- `assets/images/food/beverages/`: `mint-lemonade.svg`, `blue-lagoon.svg`, `cold-coffee.svg`, `strawberry-milkshake.svg`
- `assets/images/food/combos/`: `solo-adda-combo.svg`, `duo-adda-combo.svg`, `family-adda-feast.svg`
- `assets/images/interior/`: `restaurant-interior-01.svg`
- `assets/images/team/`: `chef-tariq.svg`, `farhana-rahman.svg`, `rafi-ahmed.svg`

### How to Replace an Image
1. Export studio cutouts on a `#191917` background or as a transparent PNG/WebP (`1200×1200` for plates, `800×800` for ingredients).
2. Save it with the matching filename (or update the `image` path in `index.html` or `data/*.json`).
