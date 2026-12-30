# Inventory data

`inventory.json` is the single source of truth for the Plush Haus catalog.

**SAMPLE DATA plus one real test listing.** Most units are sample data for site review. `PH-014` (Coddle Luke Sofa Chaise - Gray) is the first real warehouse unit added as a catalog test.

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
| `condition` | yes | `New / Open Box`, `B-Grade`, or `Heavily Worn` |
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
