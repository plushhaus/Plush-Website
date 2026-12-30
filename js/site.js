(function () {
  var CONFIG = {
    phoneDisplay: "(949) 538-7182",
    phoneTel: "+19495387182",
    sms: "+19495387182",
    instagram: "https://instagram.com/theplushhaus",
    email: "hello@theplushhaus.com",
    address: "476 W. Meats Ave, Orange, CA 92865",
    maps: "https://maps.google.com/?q=476+W.+Meats+Ave,+Orange,+CA+92865",
    inventoryUrl: "data/inventory.json"
  };

  var CONDITION_CLASS = {
    "New / Open Box": "badge-new",
    "B-Grade": "badge-bgrade",
    "Heavily Worn": "badge-worn"
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function formatPrice(n) {
    return "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  }

  function savingsPercent(unit) {
    if (!unit.retailPrice || unit.retailPrice <= unit.price) return 0;
    return Math.round((1 - unit.price / unit.retailPrice) * 100);
  }

  function conditionBadge(unit) {
    if (!unit || unit.hideConditionBadge || !unit.condition) return "";
    var cls = CONDITION_CLASS[unit.condition] || "badge-sold";
    var label = unit.condition === "Heavily Worn" ? "Heavily Worn / Clearance" : unit.condition;
    return '<span class="badge ' + cls + '">' + escapeHtml(label) + "</span>";
  }

  function smsHref(unit) {
    var body = unit
      ? "Hi, I'm interested in Unit " + unit.unitId + " — " + unit.model + ". Is it still available?"
      : "Hi, I'm interested in current warehouse inventory at Plush Haus.";
    return "sms:" + CONFIG.sms + "?&body=" + encodeURIComponent(body);
  }

  function coverPhoto(unit) {
    return (unit.photos && unit.photos[0]) || "photos/placeholders/ph-001.svg";
  }

  function loadInventory() {
    return fetch(CONFIG.inventoryUrl, { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("Could not load inventory");
      return res.json();
    });
  }

  function counts(units) {
    var available = units.filter(function (u) { return u.status === "Available"; }).length;
    var sold = units.filter(function (u) { return u.status === "Sold"; }).length;
    return { available: available, sold: sold };
  }

  function cardCtas(unit) {
    if (unit.status === "Sold") {
      return [
        '<div class="card-ctas">',
          '<a class="btn btn-secondary" href="product.html?id=' + encodeURIComponent(unit.unitId) + '">View sold unit</a>',
        "</div>"
      ].join("");
    }
    return [
      '<div class="card-ctas">',
        '<a class="btn btn-emerald" href="' + smsHref(unit) + '">Text About This Unit</a>',
        '<div class="row">',
          '<a class="btn btn-secondary" href="tel:' + CONFIG.phoneTel + '">Call ' + CONFIG.phoneDisplay + "</a>",
          '<a class="btn btn-secondary" href="' + CONFIG.instagram + '" target="_blank" rel="noopener">DM @theplushhaus</a>',
        "</div>",
        '<a class="btn btn-ghost" href="product.html?id=' + encodeURIComponent(unit.unitId) + '">View unit details →</a>',
      "</div>"
    ].join("");
  }

  function photoList(unit) {
    return unit.photos && unit.photos.length ? unit.photos : [coverPhoto(unit)];
  }

  function cardThumbs(unit) {
    var photos = photoList(unit);
    if (photos.length < 2) return "";
    return (
      '<div class="card-thumbs">' +
      photos.map(function (src, i) {
        return (
          '<button type="button" class="card-thumb" data-photo="' +
          escapeHtml(src) +
          '" aria-current="' +
          (i === 0 ? "true" : "false") +
          '" aria-label="' +
          escapeHtml(unit.model) +
          " photo " +
          (i + 1) +
          ' of ' +
          photos.length +
          '"><img src="' +
          escapeHtml(src) +
          '" alt="' +
          escapeHtml(unit.model) +
          " photo " +
          (i + 1) +
          '" loading="lazy"></button>'
        );
      }).join("") +
      "</div>"
    );
  }

  function bindCardGalleries(root) {
    (root || document).querySelectorAll(".card").forEach(function (card) {
      var main = card.querySelector(".card-media img");
      card.querySelectorAll(".card-thumb").forEach(function (thumb) {
        thumb.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (!main) return;
          main.src = thumb.getAttribute("data-photo");
          card.querySelectorAll(".card-thumb").forEach(function (t) {
            t.setAttribute("aria-current", t === thumb ? "true" : "false");
          });
        });
      });
    });
  }

  function cardHTML(unit) {
    var save = savingsPercent(unit);
    var sold = unit.status === "Sold";
    var meta = [unit.unitId, unit.brand, unit.color, unit.type || unit.category].filter(Boolean).join(" · ");
    return [
      '<article class="card" data-unit="' + escapeHtml(unit.unitId) + '">',
        '<a class="card-media" href="product.html?id=' + encodeURIComponent(unit.unitId) + '">',
          '<div class="card-badges">',
            conditionBadge(unit),
            unit.status === "Pending" ? '<span class="badge badge-pending">Pending</span>' : "",
            sold ? '<span class="badge badge-sold">Recently Sold</span>' : "",
            save ? '<span class="badge badge-save">' + save + "% off retail</span>" : "",
          "</div>",
          '<img src="' + escapeHtml(coverPhoto(unit)) + '" alt="' + escapeHtml(unit.model + " in " + unit.color) + '" loading="lazy">',
          sold ? '<div class="sold-overlay">Sold</div>' : "",
        "</a>",
        cardThumbs(unit),
        '<div class="card-body">',
          "<h3>" + escapeHtml(unit.model) + "</h3>",
          '<p class="card-meta">' + escapeHtml(meta) + "</p>",
          '<div class="price-row">',
            '<span class="price-now">' + formatPrice(unit.price) + "</span>",
            unit.retailPrice ? '<span class="price-was">' + formatPrice(unit.retailPrice) + "</span>" : "",
          "</div>",
          cardCtas(unit),
        "</div>",
      "</article>"
    ].join("");
  }

  function applyFilters(units, state) {
    var q = (state.search || "").trim().toLowerCase();
    return units.filter(function (unit) {
      if (!state.showSold && unit.status === "Sold") return false;
      if (state.category !== "All" && unit.category !== state.category) return false;
      if (state.condition !== "All" && (unit.hideConditionBadge || unit.condition !== state.condition)) return false;
      if (!q) return true;
      var hay = [unit.unitId, unit.model, unit.brand, unit.color, unit.category, unit.type, unit.costcoItem, unit.condition, unit.conditionNote]
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    }).sort(function (a, b) {
      if (state.sort === "price-asc") return a.price - b.price;
      if (state.sort === "price-desc") return b.price - a.price;
      return String(b.dateAdded).localeCompare(String(a.dateAdded));
    });
  }

  function renderCount(el, units) {
    if (!el) return;
    var c = counts(units);
    el.textContent = c.available + " Available · " + c.sold + " Recently Sold";
  }

  function initNav() {
    var btn = document.querySelector("[data-menu-btn]");
    var panel = document.querySelector("[data-mobile-nav]");
    if (!btn || !panel) return;
    btn.addEventListener("click", function () {
      var open = panel.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function initHome(units) {
    renderCount(document.getElementById("inventory-count"), units);
    var grid = document.getElementById("featured-grid");
    if (!grid) return;
    var featured = units
      .filter(function (u) { return u.status === "Available"; })
      .slice(0, 6);
    grid.innerHTML = featured.map(cardHTML).join("");
    bindCardGalleries(grid);
  }

  function initShop(units) {
    var grid = document.getElementById("product-grid");
    var countEl = document.getElementById("inventory-count");
    var resultEl = document.getElementById("filter-count");
    var state = {
      category: "All",
      condition: "All",
      search: "",
      sort: "newest",
      showSold: false
    };

    var params = new URLSearchParams(window.location.search);
    if (params.get("cat")) state.category = params.get("cat");
    if (params.get("condition")) state.condition = params.get("condition");

    function syncPills() {
      document.querySelectorAll("[data-filter-cat]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-filter-cat") === state.category ? "true" : "false");
      });
      document.querySelectorAll("[data-filter-condition]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-filter-condition") === state.condition ? "true" : "false");
      });
    }

    function render() {
      renderCount(countEl, units);
      var items = applyFilters(units, state);
      if (resultEl) {
        resultEl.textContent = items.length + (items.length === 1 ? " unit shown" : " units shown");
      }
      if (!items.length) {
        grid.innerHTML = '<div class="empty-state"><h3>No units match those filters.</h3><p>Try another category, condition, or search. Text us if you want first look at the next warehouse load.</p></div>';
        return;
      }
      grid.innerHTML = items.map(cardHTML).join("");
      bindCardGalleries(grid);
    }

    document.querySelectorAll("[data-filter-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.category = btn.getAttribute("data-filter-cat");
        syncPills();
        render();
      });
    });
    document.querySelectorAll("[data-filter-condition]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.condition = btn.getAttribute("data-filter-condition");
        syncPills();
        render();
      });
    });
    var search = document.getElementById("search-input");
    if (search) {
      search.addEventListener("input", function () {
        state.search = search.value;
        render();
      });
    }
    var sort = document.getElementById("sort-select");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        render();
      });
    }
    var soldToggle = document.getElementById("sold-toggle");
    if (soldToggle) {
      soldToggle.addEventListener("change", function () {
        state.showSold = soldToggle.checked;
        render();
      });
    }

    syncPills();
    render();
  }

  function detailCtas(unit) {
    if (unit.status === "Sold") {
      return [
        '<div class="detail-ctas">',
          '<a class="btn btn-primary" href="shop.html">See available units</a>',
          '<a class="btn btn-secondary" href="' + CONFIG.maps + '" target="_blank" rel="noopener">Warehouse Info / Directions</a>',
        "</div>"
      ].join("");
    }
    return [
      '<div class="detail-ctas">',
        '<a class="btn btn-emerald" href="' + smsHref(unit) + '">Text About This Unit</a>',
        '<div class="row">',
          '<a class="btn btn-primary" href="tel:' + CONFIG.phoneTel + '">Call ' + CONFIG.phoneDisplay + "</a>",
          '<a class="btn btn-secondary" href="' + CONFIG.instagram + '" target="_blank" rel="noopener">DM @theplushhaus</a>',
        "</div>",
        '<a class="btn btn-secondary" href="' + CONFIG.maps + '" target="_blank" rel="noopener">Warehouse Info / Directions</a>',
      "</div>"
    ].join("");
  }

  function initProduct(units) {
    var root = document.getElementById("product-root");
    if (!root) return;
    var id = new URLSearchParams(window.location.search).get("id");
    var unit = units.find(function (u) { return u.unitId === id; });
    if (!unit) {
      root.innerHTML = '<section class="not-found container"><h1>That unit is no longer listed.</h1><p>Inventory moves quickly from the Orange warehouse. Check what is available now.</p><p style="margin-top:16px;"><a class="btn btn-primary" href="shop.html">Browse inventory</a></p></section>';
      document.title = "Unit not found | Plush Haus";
      return;
    }

    document.title = unit.model + " (" + unit.unitId + ") | Plush Haus Orange, CA";
    var save = savingsPercent(unit);
    var photos = unit.photos && unit.photos.length ? unit.photos : [coverPhoto(unit)];
    var thumbs = photos.length > 1
      ? '<div class="thumbs">' + photos.map(function (src, i) {
          return '<button class="thumb" data-photo="' + escapeHtml(src) + '" aria-current="' + (i === 0 ? "true" : "false") + '"><img src="' + escapeHtml(src) + '" alt="' + escapeHtml(unit.model) + " photo " + (i + 1) + '"></button>';
        }).join("") + "</div>"
      : "";

    root.innerHTML = [
      '<section class="detail"><div class="container"><div class="detail-grid">',
        "<div>",
          '<div class="gallery-main">',
            '<div class="card-badges">',
              conditionBadge(unit),
              unit.status !== "Available" ? '<span class="badge ' + (unit.status === "Sold" ? "badge-sold" : "badge-pending") + '">' + escapeHtml(unit.status) + "</span>" : "",
              save ? '<span class="badge badge-save">' + save + "% off retail</span>" : "",
            "</div>",
            '<img id="main-photo" src="' + escapeHtml(photos[0]) + '" alt="' + escapeHtml(unit.model) + '">',
          "</div>",
          thumbs,
        "</div>",
        '<div class="detail-info">',
          '<p class="eyebrow">Unit ' + escapeHtml(unit.unitId) + "</p>",
          "<h1>" + escapeHtml(unit.model) + "</h1>",
          '<p class="card-meta">' + escapeHtml([unit.brand, unit.color, unit.type || unit.category].filter(Boolean).join(" · ")) + "</p>",
          '<div class="price-row" style="margin:14px 0;">',
            '<span class="price-now">' + formatPrice(unit.price) + "</span>",
            unit.retailPrice ? '<span class="price-was">' + formatPrice(unit.retailPrice) + " retail</span>" : "",
          "</div>",
          unit.conditionNote ? '<p class="panel">' + escapeHtml(unit.conditionNote) + "</p>" : "",
          '<dl class="spec-list">',
            unit.brand ? "<div><dt>Brand</dt><dd>" + escapeHtml(unit.brand) + "</dd></div>" : "",
            unit.type ? "<div><dt>Type</dt><dd>" + escapeHtml(unit.type) + "</dd></div>" : "",
            unit.costcoItem ? "<div><dt>Costco item</dt><dd>" + escapeHtml(unit.costcoItem) + "</dd></div>" : "",
            unit.hideConditionBadge ? "" : "<div><dt>Condition</dt><dd>" + escapeHtml(unit.condition) + "</dd></div>",
            "<div><dt>Status</dt><dd>" + escapeHtml(unit.status) + "</dd></div>",
            unit.dimensions ? "<div><dt>Dimensions</dt><dd>" + escapeHtml(unit.dimensions) + "</dd></div>" : "",
            "<div><dt>Pickup</dt><dd>" + escapeHtml(CONFIG.address) + "</dd></div>",
            "<div><dt>Payment</dt><dd>Cash, Zelle, or Venmo</dd></div>",
          "</dl>",
          detailCtas(unit),
          '<p class="card-meta" style="margin-top:14px;">Warehouse-direct from Orange, CA. Local pickup and OC delivery available. No online checkout yet — text or call to hold this unit.</p>',
        "</div>",
      "</div></div></section>"
    ].join("");

    var main = document.getElementById("main-photo");
    root.querySelectorAll(".thumb").forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        main.src = thumb.getAttribute("data-photo");
        root.querySelectorAll(".thumb").forEach(function (t) {
          t.setAttribute("aria-current", t === thumb ? "true" : "false");
        });
      });
    });
  }

  function showError(message) {
    document.querySelectorAll("[data-inventory-root]").forEach(function (el) {
      el.innerHTML = '<div class="error-state"><h3>Inventory could not be loaded.</h3><p>' + escapeHtml(message) + "</p></div>";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    var page = document.body.getAttribute("data-page");
    if (!page) return;
    loadInventory()
      .then(function (units) {
        if (!Array.isArray(units)) throw new Error("Inventory file is not a list of units");
        if (page === "home") initHome(units);
        if (page === "shop") initShop(units);
        if (page === "product") initProduct(units);
      })
      .catch(function (err) {
        showError(err.message || "Unknown error");
      });
  });
})();
