# Plush Haus

Warehouse-direct Costco and open-box furniture liquidation in Orange, CA.

- Site: [theplushhaus.com](https://theplushhaus.com)
- Instagram: [@theplushhaus](https://instagram.com/theplushhaus)
- Call / text: (949) 538-7182
- Warehouse: 476 W. Meats Ave, Orange, CA 92865

This is a static site. Netlify can publish the repository root with no build step.

## Sample inventory

`data/inventory.json` currently holds **sample data** for review, plus the first real test listing: `PH-014` Coddle Luke Sleeper Sectional - Gray. Each object is one physical unit. See `data/README.md` for the field guide.

The three Thomasville Tisdale Fabric Sectional listings (`PH-001`, `PH-002`, `PH-003`) show the same model in New / Open Box, B-Grade, and Heavily Worn condition at different whole-dollar prices.

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Tracking IDs

Meta Pixel and Google Analytics 4 snippets are commented in the HTML `<head>` of each page. Drop in the live IDs when they are ready.

## Brand split

This site is Plush Haus only. Do not add Loft Theory DTC listings (Albany Park, Lovesac, Castlery, and similar).
