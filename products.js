/* =========================================================================
   THE PLUSH HAUS — PRODUCT INVENTORY
   =========================================================================

   HOW TO ADD A NEW PRODUCT:
   1. Drop the photo(s) into the /photos folder.
      Recommended: 1200x1200px or larger, .jpg or .webp. Use lowercase, no spaces.
      Example filename: park-sectional-albany-01.jpg
   2. Copy the template object at the very top of the PRODUCTS array below
      and paste it as a new entry. Edit the values.
   3. Save the file. Reload the site. Done.

   FIELD GUIDE:
     id           — short unique slug, lowercase, dashes-only. Used in URLs/anchors.
     name         — display name shown to customers
     brand        — original retailer (Albany Park, Lovesac, etc.)
     category     — must be one of: "couches" | "chairs" | "tables" | "beds"
     condition    — one of: "overstock" | "showroom" | "like-new" | "return"
                    (overstock = sealed / showroom = sample / like-new = lightly used / return = customer return)
     price        — current asking price, number (no $ sign, no commas)
     retailPrice  — original retail price (for the strikethrough), number
     dimensions   — short string, e.g. "84\"W × 38\"D × 33\"H"
                    Use "Measurements available on request" if you don't have them yet.
     description  — 1–2 sentence honest description
     photos       — array of filenames in /photos folder. First photo is the cover.
     featured     — true to show on the homepage (3 max). false otherwise.
     available    — true if still on the floor. false hides it from the shop.

   ========================================================================= */

window.PRODUCTS = [

  /* ----- TEMPLATE — copy this when adding new products -----
  {
    id: "unique-slug-here",
    name: "Product Name",
    brand: "Brand Name",
    category: "couches",
    condition: "like-new",
    price: 0,
    retailPrice: 0,
    dimensions: "00\"W × 00\"D × 00\"H",
    description: "Honest one-liner about the piece.",
    photos: ["filename.jpg"],
    featured: false,
    available: true
  },
  ----------------------------------------------------------- */

  {
    id: "lovesac-6pc",
    name: "Lovesac 6-Piece Sactional",
    brand: "Lovesac",
    category: "couches",
    condition: "overstock",
    price: 2600,
    retailPrice: 8000,
    dimensions: "Measurements available on request",
    description: "Six-piece Sactional configuration in like-new condition. Covers and frame are mint — never lived with. Modular, so it'll fit almost any room.",
    photos: [
      "lovesac-6pc-01.jpg",
      "lovesac-6pc-02.jpg",
      "lovesac-6pc-03.jpg",
      "lovesac-6pc-04.jpg"
    ],
    featured: true,
    available: true
  },

  {
    id: "albany-park-5pc-dune-with-ottoman",
    name: "Kova 5-Piece Sectional with Storage Ottoman",
    brand: "Albany Park",
    category: "couches",
    condition: "overstock",
    price: 1895,
    retailPrice: 5842,
    dimensions: "122\"W × 79\"D × 39\"H",
    description: "Dune performance linen, 5-piece Kova configuration with a storage ottoman. Brand new — just opened the box to take these photos. Original packaging available.",
    photos: [
      "albany-park-5pc-dune-with-ottoman-01.jpg",
      "albany-park-5pc-dune-with-ottoman-02.jpg",
      "albany-park-5pc-dune-with-ottoman-03.jpg",
      "albany-park-5pc-dune-with-ottoman-04.jpg",
      "albany-park-5pc-dune-with-ottoman-05.jpg",
      "albany-park-5pc-dune-with-ottoman-06.jpg",
      "albany-park-5pc-dune-with-ottoman-07.jpg"
    ],
    featured: true,
    available: true
  },

  {
    id: "albany-park-corner-sectional-alabaster",
    name: "Kova Corner Sectional",
    brand: "Albany Park",
    category: "couches",
    condition: "overstock",
    price: 1895,
    retailPrice: 5000,
    dimensions: "Measurements available on request",
    description: "Alabaster performance fabric, deep modular corner sectional from the Kova line. Brand-new condition — overstock from the warehouse, never assembled in a home.",
    photos: [
      "albany-park-corner-sectional-alabaster-01.jpg",
      "albany-park-corner-sectional-alabaster-02.jpg",
      "albany-park-corner-sectional-alabaster-03.jpg",
      "albany-park-corner-sectional-alabaster-04.jpg",
      "albany-park-corner-sectional-alabaster-05.jpg",
      "albany-park-corner-sectional-alabaster-06.jpg",
      "albany-park-corner-sectional-alabaster-07.jpg",
      "albany-park-corner-sectional-alabaster-08.jpg",
      "albany-park-corner-sectional-alabaster-09.jpg"
    ],
    featured: false,
    available: true
  },

  {
    id: "albany-park-4pc-oatmeal-chenille",
    name: "Park 4-Piece Sectional",
    brand: "Albany Park",
    category: "couches",
    condition: "overstock",
    price: 1695,
    retailPrice: 4500,
    dimensions: "Measurements available on request",
    description: "Oatmeal chenille upholstery, modular 4-piece configuration. Brand-new condition — overstock with original tags.",
    photos: [
      "albany-park-4pc-oatmeal-chenille-01.jpg",
      "albany-park-4pc-oatmeal-chenille-02.jpg",
      "albany-park-4pc-oatmeal-chenille-03.jpg",
      "albany-park-4pc-oatmeal-chenille-04.jpg",
      "albany-park-4pc-oatmeal-chenille-05.jpg",
      "albany-park-4pc-oatmeal-chenille-06.jpg",
      "albany-park-4pc-oatmeal-chenille-07.jpg"
    ],
    featured: false,
    available: true
  },

  {
    id: "albany-park-kova-4pc-sand",
    name: "Kova 4-Piece Sectional",
    brand: "Albany Park",
    category: "couches",
    condition: "overstock",
    price: 1695,
    retailPrice: 4500,
    dimensions: "Measurements available on request",
    description: "Sand performance fabric, modular 4-piece in the Kova line. Brand-new — overstock direct from the brand, ready to take home.",
    photos: [
      "albany-park-kova-4pc-sand-01.jpg",
      "albany-park-kova-4pc-sand-02.jpg",
      "albany-park-kova-4pc-sand-03.jpg"
    ],
    featured: false,
    available: true
  }

];
