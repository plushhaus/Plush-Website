# Plush Haus

Warehouse-direct Costco and open-box furniture liquidation in Orange, CA.

- Site: [theplushhaus.com](https://theplushhaus.com)
- Instagram: [@theplushhaus](https://instagram.com/theplushhaus)
- Warehouse: Orange, CA — exact address sent once an appointment is confirmed
- Visits: by appointment only. We're a warehouse, not a showroom.

This is a static site. Netlify can publish the repository root with no build step.

Pages: `/` Home, `/shop/` Shop, `/visit/` Book a Visit, `/about/` About, and `/shop/ph-014/` for a unit. Old `product.html?id=PH-014` links still work.

`js/config.js` holds `MESSENGER_URL`. Paste the Facebook Messenger link there to show the **Message us on Facebook** button. Leave it blank to hide that button and use **Book a visit** instead.

`data/config.json` holds `guaranteeText` (the sales-policy line shown on every product page; null hides the block) and `googleReviewUrl` (blank hides the Google review link). `data/reviews.json` starts empty so the reviews section stays hidden until real reviews are added.

## Inventory

`data/inventory.json` is the live warehouse catalog. Each object is one physical unit. See `data/README.md` for the field guide. Units with no photos show the `photos/placeholders/photo-coming-soon.svg` placeholder.

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Tracking IDs

Meta Pixel and Google Analytics 4 snippets are commented in the HTML `<head>` of each page. Drop in the live IDs when they are ready.

## Brand split

This site is Plush Haus only. Do not add Loft Theory DTC listings (Albany Park, Lovesac, Castlery, and similar).
