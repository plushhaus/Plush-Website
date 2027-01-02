(function () {
  var CONFIG = {
    instagram: "https://instagram.com/theplushhaus",
    email: "hello@theplushhaus.com",
    inventoryUrl: "/data/inventory.json",
    reviewsUrl: "/data/reviews.json",
    sampleReviewsUrl: "/data/reviews.sample.json",
    configUrl: "/data/config.json"
  };
  var WAREHOUSE_NOTE = "We're a warehouse, not a showroom. Visits are by appointment only — most pieces are stored and get pulled out for your visit.";
  var ADDRESS_NOTE = "Orange, CA — exact address sent once your appointment is confirmed.";
  var PLACEHOLDER = "photos/placeholders/photo-coming-soon.svg";

  var GRADES = {
    "Grade A – Like New": {
      id: "Grade A – Like New",
      short: "Grade A",
      badgeClass: "badge-open",
      definition: "Open-box or barely used, with no meaningful wear."
    },
    "Grade B – Excellent": {
      id: "Grade B – Excellent",
      short: "Grade B",
      badgeClass: "badge-light",
      definition: "Light use. Any small mark is noted on the listing."
    },
    "Grade C – Good": {
      id: "Grade C – Good",
      short: "Grade C",
      badgeClass: "badge-visible",
      definition: "Visible wear. Still fully functional, and priced for it."
    }
  };
  var GRADE_ALIASES = {
    "Grade A – Like New": "Grade A – Like New",
    "Grade A": "Grade A – Like New",
    "New / Open Box": "Grade A – Like New",
    "Open-box": "Grade A – Like New",
    "Grade B – Excellent": "Grade B – Excellent",
    "Grade B": "Grade B – Excellent",
    "B-Grade": "Grade B – Excellent",
    "Used - Good": "Grade B – Excellent",
    "Light wear": "Grade B – Excellent",
    "Grade C – Good": "Grade C – Good",
    "Grade C": "Grade C – Good",
    "Heavily Worn": "Grade C – Good",
    "Visible wear": "Grade C – Good"
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function formatPrice(n) {
    if (n == null || n === "") return "Call for price";
    return "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  }

  function hasPrice(unit) {
    return unit && unit.price != null && unit.price !== "";
  }

  function assetUrl(path) {
    if (!path) return path;
    if (/^https?:/i.test(path) || path.charAt(0) === "/") return path;
    return "/" + path.replace(/^\.\//, "");
  }

  function productUrl(unit) {
    return "/shop/" + encodeURIComponent(String(unit.unitId).toLowerCase()) + "/";
  }

  function savingsAmount(unit) {
    if (!hasPrice(unit) || !unit.retailPrice || unit.retailPrice <= unit.price) return 0;
    return unit.retailPrice - unit.price;
  }

  function savingsPercent(unit) {
    if (!hasPrice(unit) || !unit.retailPrice || unit.retailPrice <= unit.price) return 0;
    return Math.round((1 - unit.price / unit.retailPrice) * 100);
  }

  function resolveGrade(unit) {
    if (!unit || unit.hideConditionBadge) return null;
    var raw = unit.condition;
    if (raw == null || raw === "" || raw === "Needs Check") return null;
    var mapped = GRADE_ALIASES[raw] || (GRADES[raw] ? raw : null);
    return mapped && GRADES[mapped] ? GRADES[mapped] : null;
  }

  function conditionBadge(unit) {
    var grade = resolveGrade(unit);
    if (!grade) return "";
    return (
      '<button type="button" class="badge badge-grade ' + grade.badgeClass +
      '" data-grade-tip aria-expanded="false" aria-label="' + escapeHtml(grade.id + ". " + grade.definition) + '">' +
      escapeHtml(grade.short) +
      '<span class="grade-tip"><strong>' + escapeHtml(grade.id) + "</strong><br>" + escapeHtml(grade.definition) + "</span></button>"
    );
  }

  function bindGradeTips(root) {
    (root || document).querySelectorAll("[data-grade-tip]").forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        var open = btn.getAttribute("aria-expanded") === "true";
        document.querySelectorAll("[data-grade-tip]").forEach(function (other) {
          other.setAttribute("aria-expanded", "false");
        });
        btn.setAttribute("aria-expanded", open ? "false" : "true");
      });
    });
  }

  function messengerUrl() {
    var cfg = window.PLUSH_CONFIG || {};
    return String(cfg.MESSENGER_URL || cfg.messengerUrl || "").trim();
  }

  function textNumber() {
    var cfg = window.PLUSH_CONFIG || {};
    return String(cfg.TEXT_NUMBER || cfg.textNumber || "").trim();
  }

  function digitsOnly(value) {
    return String(value || "").replace(/[^\d+]/g, "");
  }

  function formatPhone(value) {
    var digits = String(value || "").replace(/\D/g, "");
    if (digits.length === 11 && digits.charAt(0) === "1") digits = digits.slice(1);
    if (digits.length === 10) {
      return digits.slice(0, 3) + "." + digits.slice(3, 6) + "." + digits.slice(6);
    }
    return value;
  }

  function smsHref(unit) {
    var number = digitsOnly(textNumber());
    if (!number) return "";
    var body = unit && unit.model && unit.unitId
      ? "Hi, is the " + unit.model + " " + unit.unitId + " still available?"
      : "Hi, I have a question about a couch at Plush Haus.";
    return "sms:" + number + "?body=" + encodeURIComponent(body);
  }

  function visitHref(unit) {
    if (unit && unit.unitId) return "/visit/?unit=" + encodeURIComponent(unit.unitId);
    return "/visit/";
  }

  function contactButtons(unit) {
    var msg = messengerUrl();
    var book = visitHref(unit);
    var text = smsHref(unit);
    var bits = [];
    if (msg) {
      bits.push('<a class="btn btn-emerald" href="' + escapeHtml(msg) + '" target="_blank" rel="noopener">Message us on Facebook</a>');
    }
    bits.push('<a class="btn ' + (msg ? "btn-secondary" : "btn-emerald") + '" href="' + book + '">Book a visit</a>');
    if (text) {
      bits.push('<a class="btn btn-secondary" href="' + escapeHtml(text) + '">Text us</a>');
    }
    return bits.join("");
  }

  function applyContactCtas() {
    var msg = messengerUrl();
    document.querySelectorAll("[data-messenger-btn]").forEach(function (el) {
      if (msg) {
        el.hidden = false;
        el.href = msg;
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
      } else {
        el.hidden = true;
        el.removeAttribute("href");
      }
    });
    applyTextCtas();
    document.querySelectorAll(".mobile-cta").forEach(function (bar) {
      var visible = Array.prototype.filter.call(bar.querySelectorAll("a, button"), function (el) {
        return !el.hidden;
      });
      bar.setAttribute("data-count", String(Math.max(visible.length, 1)));
    });
  }

  function applyTextCtas(unit) {
    var href = smsHref(unit);
    var number = textNumber();
    document.querySelectorAll("[data-text-btn]").forEach(function (el) {
      if (href) {
        el.hidden = false;
        el.href = href;
      } else {
        el.hidden = true;
        el.removeAttribute("href");
      }
    });
    document.querySelectorAll("[data-text-number]").forEach(function (el) {
      if (number) {
        el.hidden = false;
        el.textContent = formatPhone(number);
      } else {
        el.hidden = true;
        el.textContent = "";
      }
    });
  }

  function coverPhoto(unit) {
    return assetUrl((unit.photos && unit.photos[0]) || PLACEHOLDER);
  }

  function photoList(unit) {
    var photos = unit.photos && unit.photos.length ? unit.photos : [PLACEHOLDER];
    return photos.map(assetUrl);
  }

  function unitIdFromLocation() {
    var queryId = new URLSearchParams(window.location.search).get("id");
    if (queryId) return queryId;
    var match = window.location.pathname.match(/\/shop\/([^/]+)\/?$/i);
    if (match && match[1] && match[1].toLowerCase() !== "index.html") return decodeURIComponent(match[1]);
    return null;
  }

  function findUnit(units, id) {
    if (!id) return null;
    var needle = String(id).toLowerCase();
    return units.find(function (unit) { return String(unit.unitId).toLowerCase() === needle; }) || null;
  }

  function sampleReviewsEnabled() {
    return new URLSearchParams(window.location.search).get("sampleReviews") === "1";
  }

  function loadJson(url) {
    return fetch(url, { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("Could not load " + url);
      return res.json();
    });
  }

  function loadSiteData() {
    var reviewsUrl = sampleReviewsEnabled() ? CONFIG.sampleReviewsUrl : CONFIG.reviewsUrl;
    return Promise.all([
      loadJson(CONFIG.inventoryUrl),
      loadJson(reviewsUrl).catch(function () { return []; }),
      loadJson(CONFIG.configUrl).catch(function () { return window.PLUSH_CONFIG || {}; })
    ]).then(function (parts) {
      var fileConfig = parts[2] || {};
      var inline = window.PLUSH_CONFIG || {};
      return {
        units: parts[0],
        reviews: Array.isArray(parts[1]) ? parts[1] : [],
        sampleReviews: sampleReviewsEnabled(),
        config: {
          guaranteeText: fileConfig.guaranteeText != null ? fileConfig.guaranteeText : inline.guaranteeText,
          googleReviewUrl: fileConfig.googleReviewUrl || inline.googleReviewUrl || ""
        }
      };
    });
  }

  function counts(units) {
    return {
      available: units.filter(function (u) { return u.status === "Available"; }).length,
      pending: units.filter(function (u) { return u.status === "Pending"; }).length,
      sold: units.filter(function (u) { return u.status === "Sold"; }).length
    };
  }

  function cardCtas(unit) {
    if (unit.status === "Pending") {
      return [
        '<div class="card-ctas">',
          '<a class="btn btn-secondary" href="' + productUrl(unit) + '">View unit details</a>',
        "</div>"
      ].join("");
    }
    return [
      '<div class="card-ctas">',
        '<a class="btn btn-emerald" href="' + productUrl(unit) + '">View unit details</a>',
        contactButtons(unit),
      "</div>"
    ].join("");
  }

  function cardThumbs(unit) {
    var photos = photoList(unit);
    if (photos.length < 2) return "";
    return (
      '<div class="card-thumbs">' +
      photos.map(function (src, i) {
        return (
          '<button type="button" class="card-thumb" data-photo="' + escapeHtml(src) +
          '" aria-current="' + (i === 0 ? "true" : "false") +
          '" aria-label="' + escapeHtml(unit.model) + " photo " + (i + 1) + " of " + photos.length +
          '"><img src="' + escapeHtml(src) + '" alt="' + escapeHtml(unit.model) + " photo " + (i + 1) +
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
    var meta = [unit.unitId, unit.brand, unit.color, unit.type || unit.category].filter(Boolean).join(" · ");
    return [
      '<article class="card" data-unit="' + escapeHtml(unit.unitId) + '">',
        '<div class="card-media">',
          '<div class="card-badges">',
            conditionBadge(unit),
            unit.status === "Pending" ? '<span class="badge badge-pending">Sale Pending</span>' : "",
            save && unit.status !== "Pending" ? '<span class="badge badge-save">' + save + "% off retail</span>" : "",
          "</div>",
          '<a href="' + productUrl(unit) + '"><img src="' + escapeHtml(coverPhoto(unit)) + '" alt="' + escapeHtml(unit.model) + '" loading="lazy"></a>',
        "</div>",
        cardThumbs(unit),
        '<div class="card-body">',
          "<h3>" + escapeHtml(unit.model) + "</h3>",
          '<p class="card-meta">' + escapeHtml(meta) + "</p>",
          '<div class="price-row">',
            '<span class="price-now">' + formatPrice(unit.price) + "</span>",
            hasPrice(unit) && unit.retailPrice ? '<span class="price-was">' + formatPrice(unit.retailPrice) + "</span>" : "",
          "</div>",
          cardCtas(unit),
        "</div>",
      "</article>"
    ].join("");
  }

  function applyFilters(units, state) {
    var q = (state.search || "").trim().toLowerCase();
    return units.filter(function (unit) {
      if (unit.status === "Sold") return false;
      if (unit.status !== "Available" && unit.status !== "Pending") return false;
      if (state.category !== "All" && unit.category !== state.category) return false;
      if (state.type !== "All" && (unit.type || unit.category) !== state.type) return false;
      if (state.condition !== "All") {
        var grade = resolveGrade(unit);
        if (!grade || (grade.id !== state.condition && grade.short !== state.condition)) return false;
      }
      if (state.minPrice !== "" && (!hasPrice(unit) || unit.price < Number(state.minPrice))) return false;
      if (state.maxPrice !== "" && (!hasPrice(unit) || unit.price > Number(state.maxPrice))) return false;
      if (!q) return true;
      var hay = [unit.unitId, unit.model, unit.brand, unit.color, unit.category, unit.type, unit.costcoItem, unit.condition, unit.conditionNote]
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    }).sort(function (a, b) {
      if (state.sort === "price-asc") return (a.price == null ? Infinity : a.price) - (b.price == null ? Infinity : b.price);
      if (state.sort === "price-desc") return (b.price == null ? -1 : b.price) - (a.price == null ? -1 : a.price);
      return 0;
    });
  }

  function renderCount(el, units) {
    if (!el) return;
    var c = counts(units);
    el.textContent = c.available + " Available · " + c.pending + " Sale Pending";
  }

  function facebookIcon() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z"/></svg>';
  }

  function reviewCard(review) {
    var source = review.source || "Facebook";
    var name = review.name || "";
    var date = review.date || "";
    var link = review.link || review.url || "";
    var sourceMarkup = link
      ? '<a class="review-source" href="' + escapeHtml(link) + '" target="_blank" rel="noopener">' + facebookIcon() + escapeHtml(source) + "</a>"
      : '<span class="review-source">' + facebookIcon() + escapeHtml(source) + "</span>";
    return [
      '<article class="panel review-card">',
        sourceMarkup,
        "<p>" + escapeHtml(review.text || review.quote || "") + "</p>",
        '<p class="card-meta">' + escapeHtml([name, date].filter(Boolean).join(" · ")) + "</p>",
      "</article>"
    ].join("");
  }

  function renderReviews(reviews, config, compact, sample) {
    var section = document.getElementById("reviews-section");
    var grid = document.getElementById("reviews-grid");
    var usable = (reviews || []).filter(function (review) {
      return review && (review.text || review.quote);
    });
    if (!section || !grid) return;
    if (!usable.length) {
      section.hidden = true;
      return;
    }
    section.hidden = false;
    var note = section.querySelector("[data-sample-note]");
    if (sample) {
      if (!note) {
        note = document.createElement("p");
        note.className = "sample-note";
        note.setAttribute("data-sample-note", "true");
        note.textContent = "Sample layout preview only. These are fake entries, not real customer reviews.";
        section.querySelector(".container").insertBefore(note, grid);
      }
    } else if (note) {
      note.remove();
    }
    grid.innerHTML = usable.slice(0, compact ? 2 : usable.length).map(reviewCard).join("");
  }

  function pickCompareUnit(units) {
    var preferred = findUnit(units, "PH-023");
    if (preferred && preferred.status === "Available" && hasPrice(preferred) && preferred.retailPrice) return preferred;
    return units.find(function (unit) {
      return unit.status === "Available" && hasPrice(unit) && unit.retailPrice && unit.photos && unit.photos.length;
    }) || units.find(function (unit) {
      return unit.status === "Available" && hasPrice(unit) && unit.retailPrice;
    }) || null;
  }

  function maxSavePercent(units) {
    return units.reduce(function (max, unit) {
      if (unit.status !== "Available") return max;
      return Math.max(max, savingsPercent(unit));
    }, 0);
  }

  function renderCompare(units) {
    var root = document.getElementById("price-compare");
    if (!root) return;
    var unit = pickCompareUnit(units);
    if (!unit) {
      root.innerHTML = "<p>Current warehouse prices are listed on each unit. Book a visit to see a piece in person.</p>";
      return;
    }
    var save = savingsAmount(unit);
    var photo = coverPhoto(unit);
    root.innerHTML = [
      '<div class="compare-layout">',
        photo ? '<div class="hero-visual compare-photo"><img src="' + escapeHtml(photo) + '" alt="' + escapeHtml(unit.model) + '"></div>' : "",
        '<div>',
          '<div class="compare-grid">',
            '<article class="price-card">',
              '<p class="kicker">Retail on this listing</p>',
              "<h3>" + escapeHtml(unit.model) + "</h3>",
              '<p class="big">' + formatPrice(unit.retailPrice) + "</p>",
              "<p>This is the retail figure stored on unit " + escapeHtml(unit.unitId) + ".</p>",
            "</article>",
            '<article class="price-card ours">',
              '<p class="kicker">Our warehouse price</p>',
              "<h3>" + escapeHtml(unit.model) + "</h3>",
              '<p class="big">' + formatPrice(unit.price) + "</p>",
              save ? '<span class="save-pill">You keep ' + formatPrice(save) + "</span>" : "",
              '<p style="margin-top:12px;"><a href="' + productUrl(unit) + '">See this actual unit →</a></p>',
            "</article>",
          "</div>",
          '<p class="card-meta" style="margin-top:14px;">Photo and prices are from the live listing for ' + escapeHtml(unit.unitId) + ". Each card is one physical couch.</p>",
        "</div>",
      "</div>"
    ].join("");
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

  function initHome(data) {
    renderCount(document.getElementById("inventory-count"), data.units);
    var maxSave = maxSavePercent(data.units);
    var saveEl = document.getElementById("hero-save");
    if (saveEl && maxSave) saveEl.textContent = "Current available units go up to " + maxSave + "% off the listed retail.";
    renderCompare(data.units);
    var grid = document.getElementById("featured-grid");
    if (grid) {
      var available = data.units.filter(function (u) { return u.status === "Available"; });
      grid.innerHTML = available.map(cardHTML).join("");
      bindCardGalleries(grid);
      bindGradeTips(grid);
    }
    renderReviews(data.reviews, data.config, false, data.sampleReviews);
  }

  function fillTypeOptions(units) {
    var select = document.getElementById("type-select");
    if (!select) return;
    var types = [];
    units.forEach(function (unit) {
      if (unit.status === "Sold") return;
      var type = unit.type || unit.category;
      if (type && types.indexOf(type) === -1) types.push(type);
    });
    types.sort();
    select.innerHTML = '<option value="All">All types</option>' + types.map(function (type) {
      return '<option value="' + escapeHtml(type) + '">' + escapeHtml(type) + "</option>";
    }).join("");
  }

  function initShop(data) {
    var grid = document.getElementById("product-grid");
    var countEl = document.getElementById("inventory-count");
    var resultEl = document.getElementById("filter-count");
    var state = {
      category: "All",
      type: "All",
      condition: "All",
      search: "",
      sort: "newest",
      minPrice: "",
      maxPrice: ""
    };
    var params = new URLSearchParams(window.location.search);
    if (params.get("cat")) state.category = params.get("cat");
    if (params.get("condition")) {
      state.condition = GRADE_ALIASES[params.get("condition")] || params.get("condition");
    }
    fillTypeOptions(data.units);

    function syncPills() {
      document.querySelectorAll("[data-filter-cat]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-filter-cat") === state.category ? "true" : "false");
      });
      document.querySelectorAll("[data-filter-condition]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-filter-condition") === state.condition ? "true" : "false");
      });
    }

    function render() {
      renderCount(countEl, data.units);
      var items = applyFilters(data.units, state);
      if (resultEl) resultEl.textContent = items.length + (items.length === 1 ? " unit shown" : " units shown");
      if (!items.length) {
        grid.innerHTML = '<div class="empty-state"><h3>No units match those filters.</h3><p>Try another category, type, condition, or price. Book a visit if you want first look at the next warehouse load.</p></div>';
        return;
      }
      grid.innerHTML = items.map(cardHTML).join("");
      bindCardGalleries(grid);
      bindGradeTips(grid);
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
    if (search) search.addEventListener("input", function () { state.search = search.value; render(); });
    var sort = document.getElementById("sort-select");
    if (sort) sort.addEventListener("change", function () { state.sort = sort.value; render(); });
    var typeSelect = document.getElementById("type-select");
    if (typeSelect) typeSelect.addEventListener("change", function () { state.type = typeSelect.value; render(); });
    var minPrice = document.getElementById("price-min");
    var maxPrice = document.getElementById("price-max");
    if (minPrice) minPrice.addEventListener("input", function () { state.minPrice = minPrice.value; render(); });
    if (maxPrice) maxPrice.addEventListener("input", function () { state.maxPrice = maxPrice.value; render(); });

    syncPills();
    render();
  }

  function specRow(label, value) {
    if (value == null || value === "") return "";
    var text = Array.isArray(value) ? value.join(", ") : String(value);
    if (!text) return "";
    return "<div><dt>" + escapeHtml(label) + "</dt><dd>" + escapeHtml(text) + "</dd></div>";
  }

  function setMeta(name, content, attr) {
    var selector = attr === "property" ? 'meta[property="' + name + '"]' : 'meta[name="' + name + '"]';
    var el = document.querySelector(selector);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr || "name", name);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  }

  function bindGallery(root, photos) {
    var main = document.getElementById("main-photo");
    var index = 0;
    function show(next) {
      index = (next + photos.length) % photos.length;
      if (main) main.src = photos[index];
      root.querySelectorAll(".thumb").forEach(function (thumb, i) {
        thumb.setAttribute("aria-current", i === index ? "true" : "false");
      });
    }
    root.querySelectorAll(".thumb").forEach(function (thumb, i) {
      thumb.addEventListener("click", function () { show(i); });
    });
    var prev = document.getElementById("gallery-prev");
    var next = document.getElementById("gallery-next");
    if (prev) prev.addEventListener("click", function () { show(index - 1); });
    if (next) next.addEventListener("click", function () { show(index + 1); });
    var startX = 0;
    var media = root.querySelector(".gallery-main");
    if (media) {
      media.addEventListener("touchstart", function (event) {
        startX = event.changedTouches[0].clientX;
      }, { passive: true });
      media.addEventListener("touchend", function (event) {
        var delta = event.changedTouches[0].clientX - startX;
        if (Math.abs(delta) < 40) return;
        show(delta < 0 ? index + 1 : index - 1);
      }, { passive: true });
    }
  }

  function conditionGuideHTML() {
    return [
      '<section class="panel product-block" id="condition-guide">',
        "<h2>Condition guide</h2>",
        "<p>When a grade is confirmed, we use one of these three labels. Tap a badge for the short definition.</p>",
        '<div class="condition-grid" style="margin-top:12px;">',
          Object.keys(GRADES).map(function (key) {
            var grade = GRADES[key];
            return '<article><span class="badge ' + grade.badgeClass + '">' + escapeHtml(grade.short) + "</span><h3 style=\"margin-top:8px;\">" + escapeHtml(grade.id) + "</h3><p>" + escapeHtml(grade.definition) + "</p></article>";
          }).join(""),
        "</div>",
      "</section>"
    ].join("");
  }

  function initProduct(data) {
    var root = document.getElementById("product-root");
    if (!root) return;
    var unit = findUnit(data.units, unitIdFromLocation());
    if (!unit) {
      root.innerHTML = '<section class="not-found container"><h1>That unit is no longer listed.</h1><p>Inventory moves quickly from the Orange warehouse. Check what is available now.</p><p style="margin-top:16px;"><a class="btn btn-primary" href="/shop/">Browse inventory</a></p></section>';
      document.title = "Unit not found | Plush Haus";
      return;
    }

    var priceLabel = formatPrice(unit.price);
    document.title = unit.model + (hasPrice(unit) ? " for " + priceLabel : "") + " | Orange, CA | Plush Haus";
    setMeta("description", unit.model + (hasPrice(unit) ? " for " + priceLabel : "") + " at the Plush Haus warehouse in Orange, CA. Book an appointment to see this unit.");
    setMeta("og:title", unit.model + " for " + priceLabel + " | Orange, CA", "property");
    setMeta("og:description", unit.model + " for " + priceLabel + " from the Plush Haus warehouse in Orange, CA.", "property");

    var photos = photoList(unit);
    var save = savingsAmount(unit);
    var sold = unit.status === "Sold";
    var pending = unit.status === "Pending";
    var grade = resolveGrade(unit);
    var thumbs = photos.length > 1
      ? '<div class="thumbs">' + photos.map(function (src, i) {
          return '<button class="thumb" data-photo="' + escapeHtml(src) + '" aria-current="' + (i === 0 ? "true" : "false") + '"><img src="' + escapeHtml(src) + '" alt="' + escapeHtml(unit.model) + " photo " + (i + 1) + '"></button>';
        }).join("") + "</div>"
      : "";
    var related = data.units.filter(function (item) {
      if (item.unitId === unit.unitId || item.status !== "Available") return false;
      return (item.type || item.category) === (unit.type || unit.category);
    }).slice(0, 3);
    var guarantee = data.config.guaranteeText
      ? '<section class="panel product-block"><h2>Sales policy</h2><p>' + escapeHtml(data.config.guaranteeText) + "</p></section>"
      : "";

    root.innerHTML = [
      sold ? '<div class="sold-banner">Sold</div>' : "",
      '<section class="detail"><div class="container"><div class="detail-grid">',
        "<div>",
          '<div class="gallery-main">',
            '<div class="card-badges">',
              conditionBadge(unit),
              sold ? '<span class="badge badge-sold">Sold</span>' : "",
              pending ? '<span class="badge badge-pending">Sale Pending</span>' : "",
            "</div>",
            photos.length > 1 ? '<button type="button" class="gallery-nav prev" id="gallery-prev" aria-label="Previous photo">‹</button>' : "",
            '<img id="main-photo" src="' + escapeHtml(photos[0]) + '" alt="' + escapeHtml(unit.model) + '">',
            photos.length > 1 ? '<button type="button" class="gallery-nav next" id="gallery-next" aria-label="Next photo">›</button>' : "",
          "</div>",
          thumbs,
        "</div>",
        '<div class="detail-info">',
          '<p class="eyebrow">Unit ' + escapeHtml(unit.unitId) + "</p>",
          "<h1>" + escapeHtml(unit.model) + "</h1>",
          conditionBadge(unit),
          '<div class="price-block">',
            hasPrice(unit) && unit.retailPrice ? '<p class="card-meta">Our price</p>' : "",
            '<div class="price-row">',
              '<span class="price-now">' + priceLabel + "</span>",
              hasPrice(unit) && unit.retailPrice ? '<span class="price-was">' + formatPrice(unit.retailPrice) + " retail</span>" : "",
            "</div>",
            save ? '<p class="save-line">You save ' + formatPrice(save) + "</p>" : "",
          "</div>",
          unit.conditionNote ? '<p class="panel">' + escapeHtml(unit.conditionNote) + "</p>" : "",
          '<dl class="spec-list">',
            specRow("Brand", unit.brand),
            specRow("Type", unit.type),
            specRow("Costco item", unit.costcoItem),
            grade ? specRow("Condition", grade.id) : "",
            specRow("Dimensions", unit.dimensions),
            specRow("Materials", unit.materials),
            specRow("Pieces", unit.pieces),
            specRow("Seats", unit.seats),
            specRow("Features", unit.features),
            specRow("Status", unit.status),
          "</dl>",
          sold
            ? '<div class="detail-ctas"><a class="btn btn-primary" href="/shop/">See available units</a></div>'
            : pending
            ? '<div class="detail-ctas"><a class="btn btn-secondary" href="/shop/">Sale pending — see other units</a></div>'
            : '<div class="detail-ctas">' + contactButtons(unit) + "</div>",
          '<p class="warehouse-note">' + WAREHOUSE_NOTE + "</p>",
          '<section class="panel product-block">',
            "<h2>See it in person</h2>",
            "<p>We're a warehouse, not a showroom. Book an appointment and we'll pull the piece out so you can see it first.</p>",
            "<p>" + ADDRESS_NOTE + "</p>",
            '<p style="margin-top:12px;"><a class="btn btn-secondary" href="' + visitHref(unit) + '">Book a visit</a></p>',
          "</section>",
          '<section class="panel product-block">',
            "<h2>Pickup, delivery, and payment</h2>",
            "<p>Pickup is at our Orange warehouse after your appointment is confirmed. " + ADDRESS_NOTE + " Delivery is available and quoted by distance. We accept cash, Zelle, and Venmo. All sales are final.</p>",
          "</section>",
          conditionGuideHTML(),
          guarantee,
        "</div>",
      "</div></div></section>",
      related.length
        ? '<section class="product-related"><div class="container"><div class="section-head"><h2>More like this</h2></div><div class="product-grid" id="related-grid">' + related.map(cardHTML).join("") + "</div></div></section>"
        : "",
      '<section id="reviews-section" class="product-related" hidden><div class="container"><div class="section-head"><h2>Facebook reviews</h2></div><div class="condition-grid" id="reviews-grid"></div></div></section>'
    ].join("");

    bindGallery(root, photos);
    bindCardGalleries(document.getElementById("related-grid"));
    bindGradeTips(root);
    applyTextCtas(unit);
    renderReviews(data.reviews, data.config, true, data.sampleReviews);
  }

  function initVisit() {
    var unitField = document.getElementById("visit-items");
    var unitId = new URLSearchParams(window.location.search).get("unit");
    if (!unitField || !unitId) return;
    unitField.value = unitId;
    loadJson(CONFIG.inventoryUrl).then(function (units) {
      var unit = findUnit(units, unitId);
      if (unit) {
        unitField.value = unit.unitId + " — " + unit.model;
        applyTextCtas(unit);
      }
    }).catch(function () {});
  }

  function showError(message) {
    document.querySelectorAll("[data-inventory-root]").forEach(function (el) {
      el.innerHTML = '<div class="error-state"><h3>Inventory could not be loaded.</h3><p>' + escapeHtml(message) + "</p></div>";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    applyContactCtas();
    var page = document.body.getAttribute("data-page");
    if (page === "visit") initVisit();
    if (page === "home" || page === "product") {
      loadSiteData()
        .then(function (data) {
          if (!Array.isArray(data.units)) throw new Error("Inventory file is not a list of units");
          if (page === "home") initHome(data);
          if (page === "product") initProduct(data);
        })
        .catch(function (err) {
          showError(err.message || "Unknown error");
        });
      return;
    }
    if (!page || page === "about" || page === "visit" || page === "city" || page === "thanks") return;
    loadSiteData()
      .then(function (data) {
        if (!Array.isArray(data.units)) throw new Error("Inventory file is not a list of units");
        if (page === "shop") initShop(data);
      })
      .catch(function (err) {
        showError(err.message || "Unknown error");
      });
  });
})();
