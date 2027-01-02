# Plush Haus

Warehouse-direct Costco and open-box furniture liquidation in Orange, CA.

- Site: [theplushhaus.com](https://theplushhaus.com)
- Instagram: [@theplushhaus](https://instagram.com/theplushhaus)
- Warehouse: Orange, CA — exact address sent once an appointment is confirmed
- Visits: by appointment only. We're a warehouse, not a showroom.

This is a static site. Netlify can publish the repository root with no build step.

Pages: `/` Home, `/shop/` Shop, `/visit/` Book a Visit, `/about/` About, and `/shop/ph-014/` for a unit. Old `product.html?id=PH-014` links still work.

`js/config.js` holds:
- `MESSENGER_URL`. Paste the Facebook Messenger link there to show the **Message us on Facebook** button. Leave it blank to hide that button and use **Book a visit** instead.
- `TEXT_NUMBER`. Paste the texting number to show **Text us**. Leave it blank to keep the button hidden. On product pages the text is prefilled with the model and Unit ID. On desktop the number also shows as text.

`data/config.json` holds `guaranteeText` (the sales-policy line shown on every product page; null hides the block) and `googleReviewUrl` (unused while reviews are Facebook-only).

`data/reviews.json` starts empty so the reviews section stays hidden until real Facebook reviews are added. Each entry can include `name` (first name + last initial), `text`, optional `date`, optional `source` (defaults to Facebook), and optional `link` to the original post. Preview the layout on a deploy with `?sampleReviews=1`, which loads the clearly fake entries in `data/reviews.sample.json`.

## Condition grades

Shop cards and product pages show a grade badge when the unit has a confirmed condition. Old inventory values still work:

- `New / Open Box`, `Grade A`, or `Grade A – Like New` → Grade A – Like New
- `B-Grade`, `Used - Good`, `Grade B`, or `Grade B – Excellent` → Grade B – Excellent
- `Heavily Worn`, `Grade C`, or `Grade C – Good` → Grade C – Good
- `Needs Check`, missing, null, or `hideConditionBadge: true` → no grade badge

## Inventory

`data/inventory.json` is the live warehouse catalog. Each object is one physical unit. See `data/README.md` for the field guide. Units with no photos show the `photos/placeholders/photo-coming-soon.svg` placeholder.

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`. For the sample reviews layout, open `http://localhost:8080/?sampleReviews=1`.

## Tracking IDs

Meta Pixel and Google Analytics 4 snippets are commented in the HTML `<head>` of each page. Drop in the live IDs when they are ready.

## Brand split

This site is Plush Haus only. Do not add Loft Theory DTC listings (Albany Park, Lovesac, Castlery, and similar).
