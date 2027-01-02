# Inventory data

`inventory.json` is the single source of truth for the Plush Haus catalog.

This file is the live Plush Haus warehouse catalog. Each object is one physical unit.

## Shape

The file is a JSON array. **1 object = 1 physical unit.**

| Field | Required | Notes |
| --- | --- | --- |
| `unitId` | yes | Unique ID, e.g. `PH-001` |
| `model` | yes | Display name |
| `brand` | no | Source or brand, e.g. `Costco (Coddle)` |
| `color` | yes | Color name |
| `type` | no | More specific type, e.g. `Sofa Chaise` |
| `hideConditionBadge` | no | `true` hides the condition badge and condition row until condition is confirmed |
| `costcoItem` | no | Costco item number |
| `category` | yes | `Sectionals`, `Sofas`, `Recliners`, `Chairs`, or `Other` |
| `condition` | yes | Preferred values: `Grade A`, `Grade B`, `Grade C`, or the full labels `Grade A – Like New`, `Grade B – Excellent`, `Grade C – Good`. Old values still work: `New / Open Box` → A, `B-Grade` and `Used - Good` → B, `Heavily Worn` → C. Use `Needs Check` or leave blank to hide the grade badge. `hideConditionBadge: true` also hides it. |
| `price` | yes | Whole dollars, integer |
| `retailPrice` | no | Whole dollars, integer. Used for the % off retail badge |
| `conditionNote` | no | Plain-English note shown on the detail view |
| `status` | yes | `Available`, `Pending`, or `Sold` |
| `photos` | yes | Array of local image paths. First photo is the cover |
| `dimensions` | no | Short string, e.g. W×D×H. Leave blank if unknown |
| `materials` | no | Materials, only when confirmed |
| `pieces` | no | Piece count, only when confirmed |
| `seats` | no | Seat count, only when confirmed |
| `features` | no | Feature list or short string, only when confirmed |
| `dateAdded` | yes | `YYYY-MM-DD` |
| `dateSold` | no | `YYYY-MM-DD` when sold, otherwise `null` |

## Updating a unit

1. Add photos under `/photos`.
2. Edit the matching object in `inventory.json`.
3. Save and reload the site. No build step is required.

Keep prices as whole dollars. Do not add DTC brand listings from Loft Theory (Albany Park, Lovesac, Castlery, and similar).

## Facebook reviews

`reviews.json` is a list of Facebook reviews. Leave it as `[]` to hide the section. Each object:

| Field | Required | Notes |
| --- | --- | --- |
| `name` | yes | First name + last initial, e.g. `Alex M.` |
| `text` | yes | The review text |
| `date` | no | Display date |
| `source` | no | Defaults to `Facebook` |
| `link` | no | URL of the original Facebook post |

Do not invent reviews. `reviews.sample.json` holds two clearly fake entries for layout preview only, via `?sampleReviews=1`.
