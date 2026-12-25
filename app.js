/* ============================================================================
   MyWebsite Studio — Interactive Application Engine
   Cart, Checkout, Invoices, Filters, Lightbox, Estimator, API & Admin Console.
   Works both WITH the included Node.js backend AND standalone as static files.
   ============================================================================ */

(function () {
  "use strict";

  const DATA = window.STUDIO_DATA;
  const STORAGE_KEYS = {
    cart: "mws_cart_v1",
    currency: "mws_currency_v1",
    theme: "mws_theme_v1",
    localOrders: "mws_orders_fallback_v1",
    localInquiries: "mws_inquiries_fallback_v1"
  };

  // Application State
  const state = {
    currency: localStorage.getItem(STORAGE_KEYS.currency) || "USD",
    cart: loadJSON(STORAGE_KEYS.cart, []),
    promo: null,
    storeFilter: "all",
    storeSearch: "",
    portfolioFilter: "all",
    activeProduct: null,
    selectedTierIdx: 0,
    activePortfolio: null,
    paymentMethod: "M-Pesa STK Push",
    testimonialIdx: 0,
    lightboxItems: [],
    lightboxIdx: 0,
    lastReceipt: null,
    estimator: {
      type: "website",
      basePrice: 950,
      baseWeeks: 2,
      pages: 5,
      addons: [],
      paceMult: 1
    }
  };

  // Helpers
  function $(sel, root = document) { return root.querySelector(sel); }
  function $$(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(usdAmount) {
    const cfg = DATA.currencies[state.currency] || DATA.currencies.USD;
    const val = usdAmount * cfg.rate;
    return `${cfg.symbol}${val.toLocaleString("en-US", {
      minimumFractionDigits: cfg.decimals,
      maximumFractionDigits: cfg.decimals
    })}`;
  }

  function toast(message, type = "default") {
    const container = $("#toastContainer");
    const el = document.createElement("div");
    el.className = `toast ${type !== "default" ? "toast--" + type : ""}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  // API Wrapper (gracefully falls back to localStorage when opened statically)
  async function apiRequest(url, options = {}) {
    try {
      const res = await fetch(url, {
        headers: { "Content-Type": "application/json", ...(options.headers || {}) },
        ...options
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { ok: true, data: await res.json(), offline: false };
    } catch {
      return { ok: false, offline: true };
    }
  }

  // Theme Toggle
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme) || "light";
    applyTheme(saved);
    $("#themeToggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem(STORAGE_KEYS.theme, next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    $("#themeIconSun").style.display = isDark ? "block" : "none";
    $("#themeIconMoon").style.display = isDark ? "none" : "block";
  }

  // Currency Switcher
  function initCurrency() {
    const desk = $("#currencySelect");
    const mob = $("#mobileCurrencySelect");
    desk.value = state.currency;
    mob.value = state.currency;

    const handleChange = (val) => {
      state.currency = val;
      desk.value = val;
      mob.value = val;
      localStorage.setItem(STORAGE_KEYS.currency, val);
      refreshAllPrices();
    };

    desk.addEventListener("change", (e) => handleChange(e.target.value));
    mob.addEventListener("change", (e) => handleChange(e.target.value));
  }

  function refreshAllPrices() {
    $$("[data-price-usd]").forEach((el) => {
      el.textContent = formatMoney(Number(el.dataset.priceUsd));
    });
    renderStore();
    renderCart();
    renderEstimator();
    if (state.activeProduct) renderProductTiers();
  }

  // Sticky Header & Mobile Menu
  function initNav() {
    const header = $("#siteHeader");
    window.addEventListener("scroll", () => {
      header.classList.toggle("scrolled", window.scrollY > 12);
    }, { passive: true });

    const btn = $("#mobileMenuBtn");
    const drawer = $("#mobileNav");
    btn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    $$("a", drawer).forEach((a) => {
      a.addEventListener("click", () => {
        drawer.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
    });

    // Smooth service prefill buttons
    $$("[data-request-service]").forEach((el) => {
      el.addEventListener("click", () => {
        const svc = el.dataset.requestService;
        $("#cService").value = svc;
        $("#cMessage").value = `Hi team, I'd like to book the ${svc} package. Please share next steps and availability.`;
        $("#contact").scrollIntoView({ behavior: "smooth" });
        setTimeout(() => $("#cName").focus(), 450);
      });
    });
  }

  // Render Digital Store
  function renderStore() {
    const grid = $("#storeGrid");
    const term = state.storeSearch.trim().toLowerCase();
    const filtered = DATA.products.filter((p) => {
      const matchCat = state.storeFilter === "all" || p.category === state.storeFilter;
      const matchText = !term ||
        p.title.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term);
      return matchCat && matchText;
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        <h3>No matching products found</h3>
        <p style="margin-top:6px;">Try clearing your search or choosing another category.</p>
      </div>`;
      return;
    }

    grid.innerHTML = filtered.map((p) => `
      <article class="product-card">
        <div class="product-media" data-open-product="${escapeHTML(p.id)}">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}" loading="lazy">
          <span class="product-tag">${escapeHTML(p.tag)}</span>
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span>${escapeHTML(p.category)}</span>
            <span class="product-rating">★ ${escapeHTML(p.rating)} (${p.sales})</span>
          </div>
          <h3 data-open-product="${escapeHTML(p.id)}">${escapeHTML(p.title)}</h3>
          <p>${escapeHTML(p.description)}</p>
          <div class="product-footer">
            <div class="product-price">
              ${formatMoney(p.price)}
              ${p.compareAt ? `<s>${formatMoney(p.compareAt)}</s>` : ""}
            </div>
            <button class="btn btn--primary btn--sm" type="button" data-quick-add="${escapeHTML(p.id)}">Add to Cart</button>
          </div>
        </div>
      </article>
    `).join("");

    $$("[data-open-product]", grid).forEach((el) => {
      el.addEventListener("click", () => openProductModal(el.dataset.openProduct));
    });
    $$("[data-quick-add]", grid).forEach((el) => {
      el.addEventListener("click", () => {
        const prod = DATA.products.find((p) => p.id === el.dataset.quickAdd);
        if (prod) addToCart(prod, prod.tiers[0]);
      });
    });
  }

  function initStoreControls() {
    $$("#storeFilters .filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        $$("#storeFilters .filter-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        state.storeFilter = pill.dataset.filter;
        renderStore();
      });
    });
    $("#storeSearch").addEventListener("input", (e) => {
      state.storeSearch = e.target.value;
      renderStore();
    });
  }

  // Product Detail Modal
  function openProductModal(id) {
    const p = DATA.products.find((x) => x.id === id);
    if (!p) return;
    state.activeProduct = p;
    state.selectedTierIdx = 0;

    $("#pmImage").src = p.image;
    $("#pmImage").alt = p.title;
    $("#pmCategory").textContent = `${p.category} · ${p.sales} sales`;
    $("#pmTitle").textContent = p.title;
    $("#pmDesc").textContent = p.description;
    $("#pmFeatures").innerHTML = p.features.map((f) => `<span class="chip">${escapeHTML(f)}</span>`).join("");

    renderProductTiers();
    openModal("productModal");
  }

  function renderProductTiers() {
    const p = state.activeProduct;
    if (!p) return;
    $("#pmTiers").innerHTML = p.tiers.map((t, idx) => {
      const price = Math.round(p.price * t.mult);
      return `
        <button type="button" class="tier-btn ${idx === state.selectedTierIdx ? "active" : ""}" data-tier-idx="${idx}">
          <strong>${escapeHTML(t.name)}</strong>
          <div class="tier-price">${formatMoney(price)}</div>
          <small>${escapeHTML(t.note)}</small>
        </button>
      `;
    }).join("");

    $$("[data-tier-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedTierIdx = Number(btn.dataset.tierIdx);
        renderProductTiers();
      });
    });

    const activeTier = p.tiers[state.selectedTierIdx];
    $("#pmAddToCartBtn").textContent = `Add to Cart — ${formatMoney(Math.round(p.price * activeTier.mult))}`;
  }

  // Cart Engine
  function addToCart(product, tier) {
    const unitPrice = Math.round(product.price * tier.mult);
    const key = `${product.id}__${tier.name}`;
    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key,
        id: product.id,
        title: product.title,
        tier: tier.name,
        price: unitPrice,
        image: product.image,
        qty: 1
      });
    }
    saveJSON(STORAGE_KEYS.cart, state.cart);
    renderCart();
    toast(`Added "${product.title}" (${tier.name}) to cart`, "success");
    openCart();
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const discount = state.promo ? Math.round((subtotal * state.promo.percent) / 100) : 0;
    const total = Math.max(0, subtotal - discount);
    const count = state.cart.reduce((sum, i) => sum + i.qty, 0);
    return { subtotal, discount, total, count };
  }

  function renderCart() {
    const { subtotal, discount, total, count } = getCartTotals();
    $("#cartCount").textContent = count;
    $("#cartCountInline").textContent = count;
    $("#drawerCartCount").textContent = count;

    const container = $("#cartItems");
    if (!state.cart.length) {
      container.innerHTML = `<div class="empty-state">
        <p style="font-size:1.1rem; font-weight:700; color:var(--ink); margin-bottom:6px;">Your cart is empty</p>
        <p style="font-size:0.88rem; margin-bottom:18px;">Explore our ready-to-launch websites, UI kits, and turnkey packages.</p>
        <a href="#store" class="btn btn--primary btn--sm" id="emptyCartBrowse">Browse Store</a>
      </div>`;
      const browse = $("#emptyCartBrowse");
      if (browse) browse.addEventListener("click", closeAllOverlays);
    } else {
      container.innerHTML = state.cart.map((item) => `
        <div class="cart-item">
          <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}">
          <div>
            <div class="cart-item-title">${escapeHTML(item.title)}</div>
            <div class="cart-item-tier">${escapeHTML(item.tier)} License · ${formatMoney(item.price)}</div>
            <div class="cart-item-controls">
              <div class="qty-box">
                <button type="button" data-qty-dec="${escapeHTML(item.key)}" aria-label="Decrease quantity">−</button>
                <span>${item.qty}</span>
                <button type="button" data-qty-inc="${escapeHTML(item.key)}" aria-label="Increase quantity">+</button>
              </div>
              <div style="display:flex; align-items:center; gap:10px;">
                <strong class="mono" style="font-size:0.88rem;">${formatMoney(item.price * item.qty)}</strong>
                <button type="button" data-qty-rm="${escapeHTML(item.key)}" style="color:var(--danger); font-size:0.78rem; font-weight:600;">Remove</button>
              </div>
            </div>
          </div>
        </div>
      `).join("");

      $$("[data-qty-dec]", container).forEach((b) => b.addEventListener("click", () => updateQty(b.dataset.qtyDec, -1)));
      $$("[data-qty-inc]", container).forEach((b) => b.addEventListener("click", () => updateQty(b.dataset.qtyInc, 1)));
      $$("[data-qty-rm]", container).forEach((b) => b.addEventListener("click", () => removeCartItem(b.dataset.qtyRm)));
    }

    $("#cartSubtotal").textContent = formatMoney(subtotal);
    $("#cartDiscountRow").style.display = discount > 0 ? "flex" : "none";
    $("#cartDiscount").textContent = `-${formatMoney(discount)}`;
    $("#cartTotal").textContent = formatMoney(total);
    $("#checkoutTotal").textContent = formatMoney(total);
    $("#openCheckoutBtn").disabled = !state.cart.length;
    $("#openCheckoutBtn").style.opacity = state.cart.length ? "1" : "0.5";
  }

  function updateQty(key, delta) {
    const item = state.cart.find((i) => i.key === key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.cart = state.cart.filter((i) => i.key !== key);
    saveJSON(STORAGE_KEYS.cart, state.cart);
    renderCart();
  }

  function removeCartItem(key) {
    state.cart = state.cart.filter((i) => i.key !== key);
    saveJSON(STORAGE_KEYS.cart, state.cart);
    renderCart();
  }

  function applyPromo() {
    const code = $("#promoInput").value.trim().toUpperCase();
    const status = $("#promoStatus");
    if (!code) {
      state.promo = null;
      status.style.display = "none";
      renderCart();
      return;
    }
    const found = DATA.promoCodes[code];
    if (found) {
      state.promo = { code, ...found };
      status.style.display = "block";
      status.style.color = "var(--success)";
      status.textContent = `Applied ${code}: ${found.label}`;
      toast(`Promo ${code} applied!`, "success");
    } else {
      state.promo = null;
      status.style.display = "block";
      status.style.color = "var(--danger)";
      status.textContent = "Invalid promo code. Try LAUNCH20.";
    }
    renderCart();
  }

  // Checkout Flow + Downloadable Invoice
  function initCheckout() {
    $("#pmAddToCartBtn").addEventListener("click", () => {
      if (!state.activeProduct) return;
      addToCart(state.activeProduct, state.activeProduct.tiers[state.selectedTierIdx]);
      closeModal("productModal");
    });

    $("#openCartBtn").addEventListener("click", openCart);
    $("#viewCartInlineBtn").addEventListener("click", openCart);
    $("#closeCartBtn").addEventListener("click", closeAllOverlays);
    $("#applyPromoBtn").addEventListener("click", applyPromo);

    $("#openCheckoutBtn").addEventListener("click", () => {
      if (!state.cart.length) return;
      closeCart();
      $("#checkoutFormWrap").style.display = "block";
      $("#checkoutSuccessWrap").style.display = "none";
      openModal("checkoutModal");
    });

    $$("#payMethods .pay-method").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("#payMethods .pay-method").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.paymentMethod = btn.dataset.method;
      });
    });

    $("#checkoutForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("#coName").value.trim();
      const email = $("#coEmail").value.trim();
      const phone = $("#coPhone").value.trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast("Please enter your full name and a valid receipt email.", "error");
        return;
      }

      const totals = getCartTotals();
      const payload = {
        customerName: name,
        email,
        phone,
        paymentMethod: state.paymentMethod,
        currency: state.currency,
        promoCode: state.promo ? state.promo.code : null,
        items: state.cart,
        subtotalUSD: totals.subtotal,
        discountUSD: totals.discount,
        totalUSD: totals.total
      };

      const btn = $("#placeOrderBtn");
      btn.disabled = true;
      btn.textContent = "Initiating payment...";

      // Call real payment gateway route when available (falls back cleanly to sandbox sim)
      let gatewayNote = "";
      let paymentRef = null;
      const amountKES = Math.max(1, Math.round(totals.total * DATA.currencies.KES.rate));

      if (state.paymentMethod === "M-Pesa STK Push") {
        const payRes = await apiRequest("/api/payments/mpesa/stkpush", {
          method: "POST",
          body: JSON.stringify({ phone, amountKES })
        });
        if (payRes.ok && payRes.data?.ok) {
          paymentRef = payRes.data.checkoutRequestId;
          gatewayNote = payRes.data.simulated
            ? `M-Pesa Sandbox Sim (${payRes.data.phone}, KSh ${amountKES.toLocaleString()})`
            : `M-Pesa STK Push sent to ${phone}! Check your phone to enter PIN.`;
        } else {
          gatewayNote = `M-Pesa Sandbox Sim (${phone || "254708374149"}, KSh ${amountKES.toLocaleString()})`;
        }
      } else if (state.paymentMethod === "Paystack") {
        const payRes = await apiRequest("/api/payments/paystack/initialize", {
          method: "POST",
          body: JSON.stringify({ email, amount: amountKES, currency: "KES" })
        });
        if (payRes.ok && payRes.data?.authorizationUrl) {
          paymentRef = payRes.data.reference;
          payload.paymentRef = paymentRef;
          await apiRequest("/api/orders", { method: "POST", body: JSON.stringify(payload) });
          window.location.href = payRes.data.authorizationUrl;
          return;
        }
        paymentRef = payRes.data?.reference || "PSTK-SIM";
        gatewayNote = "Paystack Sandbox Sim (add PAYSTACK_SECRET_KEY for live checkout redirect)";
      } else if (state.paymentMethod === "Card (Stripe)") {
        const payRes = await apiRequest("/api/payments/stripe/checkout", {
          method: "POST",
          body: JSON.stringify({ email, totalUSD: totals.total, origin: window.location.origin })
        });
        if (payRes.ok && payRes.data?.url) {
          paymentRef = payRes.data.sessionId;
          payload.paymentRef = paymentRef;
          await apiRequest("/api/orders", { method: "POST", body: JSON.stringify(payload) });
          window.location.href = payRes.data.url;
          return;
        }
        paymentRef = payRes.data?.sessionId || "STRIPE-SIM";
        gatewayNote = "Stripe Sandbox Sim (add STRIPE_SECRET_KEY for live Stripe redirect)";
      } else {
        gatewayNote = "Bank Invoice generated — awaiting transfer confirmation";
      }

      payload.paymentRef = paymentRef;
      payload.status = state.paymentMethod === "Bank Invoice" ? "awaiting-transfer" : "sandbox-confirmed";

      const res = await apiRequest("/api/orders", { method: "POST", body: JSON.stringify(payload) });
      const order = res.ok && res.data && res.data.order
        ? res.data.order
        : {
            id: "MWS-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
            createdAt: new Date().toISOString(),
            ...payload
          };

      if (res.offline) {
        const list = loadJSON(STORAGE_KEYS.localOrders, []);
        list.unshift(order);
        saveJSON(STORAGE_KEYS.localOrders, list);
      }

      state.lastReceipt = order;
      state.cart = [];
      state.promo = null;
      $("#promoInput").value = "";
      $("#promoStatus").style.display = "none";
      saveJSON(STORAGE_KEYS.cart, state.cart);
      renderCart();

      btn.disabled = false;
      btn.textContent = "Place Order & Generate Receipt";

      $("#receiptSummary").textContent = `Thank you, ${order.customerName}. Your confirmation ID is ${order.id} (${order.paymentMethod}).`;
      $("#receiptBox").innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;"><strong>Order ID</strong><span class="mono">${escapeHTML(order.id)}</span></div>
        ${paymentRef ? `<div style="display:flex; justify-content:space-between; margin-bottom:8px;"><strong>Payment Ref</strong><span class="mono">${escapeHTML(paymentRef)}</span></div>` : ""}
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;"><strong>Email</strong><span>${escapeHTML(order.email)}</span></div>
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;"><strong>Items</strong><span>${order.items.map((i) => `${escapeHTML(i.title)} ×${i.qty}`).join(", ")}</span></div>
        <div style="margin-bottom:8px; padding:8px 10px; border-radius:6px; background:var(--accent-soft); color:var(--accent); font-size:0.78rem;">${escapeHTML(gatewayNote)}</div>
        <div style="display:flex; justify-content:space-between; padding-top:8px; border-top:1px solid var(--border);"><strong>Total</strong><strong class="mono">${formatMoney(order.totalUSD)}</strong></div>
      `;

      $("#checkoutFormWrap").style.display = "none";
      $("#checkoutSuccessWrap").style.display = "block";
      toast(`Order ${order.id} confirmed!`, "success");
    });

    $("#downloadReceiptBtn").addEventListener("click", () => {
      if (!state.lastReceipt) return;
      const o = state.lastReceipt;
      const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Invoice ${escapeHTML(o.id)}</title>
        <style>body{font-family:Inter,Arial,sans-serif;max-width:680px;margin:40px auto;padding:32px;border:1px solid #e2e8f0;border-radius:12px;color:#0f172a}h1{margin:0 0 6px}table{width:100%;border-collapse:collapse;margin:24px 0}th,td{text-align:left;padding:10px;border-bottom:1px solid #e2e8f0}.tot{font-size:18px;font-weight:700;text-align:right}</style></head>
        <body><h1>MyWebsite Studio — Invoice</h1><p style="color:#64748b">Order ${escapeHTML(o.id)} · ${new Date(o.createdAt).toLocaleString()}</p>
        <p><strong>Billed to:</strong> ${escapeHTML(o.customerName)} (${escapeHTML(o.email)})<br><strong>Method:</strong> ${escapeHTML(o.paymentMethod)}</p>
        <table><thead><tr><th>Item</th><th>License</th><th>Qty</th><th>Price</th></tr></thead><tbody>
        ${o.items.map((i) => `<tr><td>${escapeHTML(i.title)}</td><td>${escapeHTML(i.tier)}</td><td>${i.qty}</td><td>${formatMoney(i.price * i.qty)}</td></tr>`).join("")}
        </tbody></table><p class="tot">Total: ${formatMoney(o.totalUSD)}</p>
        <p style="font-size:12px;color:#64748b;margin-top:28px">Thank you for choosing MyWebsite Studio. Demo order ready for live payment integration.</p></body></html>`;
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${o.id}.html`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Portfolio Grid & Case Study Modal
  function renderPortfolio() {
    const grid = $("#portfolioGrid");
    const items = DATA.portfolio.filter((p) => state.portfolioFilter === "all" || p.category === state.portfolioFilter);
    grid.innerHTML = items.map((p) => `
      <article class="portfolio-card ${p.featured && state.portfolioFilter === "all" ? "featured" : ""}" data-open-pf="${escapeHTML(p.id)}">
        <div class="portfolio-thumb">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}" loading="lazy">
        </div>
        <div class="portfolio-info">
          <div>
            <div class="portfolio-cat">${escapeHTML(p.category)}</div>
            <h3>${escapeHTML(p.title)}</h3>
            <p>${escapeHTML(p.subtitle)}</p>
          </div>
          <span class="portfolio-arrow" aria-hidden="true">↗</span>
        </div>
      </article>
    `).join("");

    $$("[data-open-pf]", grid).forEach((el) => {
      el.addEventListener("click", () => openPortfolioModal(el.dataset.openPf));
    });
  }

  function initPortfolioControls() {
    $$("#portfolioFilters .filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        $$("#portfolioFilters .filter-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        state.portfolioFilter = pill.dataset.filter;
        renderPortfolio();
      });
    });

    $("#pfRequestSimilarBtn").addEventListener("click", () => {
      if (!state.activePortfolio) return;
      const p = state.activePortfolio;
      closeModal("portfolioModal");
      $("#cService").value = "Custom Quote";
      $("#cMessage").value = `Hi MyWebsite Studio! I loved the "${p.title}" (${p.category}) case study and would like a quote for a similar project.`;
      $("#contact").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => $("#cName").focus(), 450);
    });
  }

  function openPortfolioModal(id) {
    const p = DATA.portfolio.find((x) => x.id === id);
    if (!p) return;
    state.activePortfolio = p;
    $("#pfImage").src = p.image;
    $("#pfImage").alt = p.title;
    $("#pfCat").textContent = p.category;
    $("#pfTitle").textContent = p.title;
    $("#pfDesc").textContent = p.description;
    $("#pfMetrics").innerHTML = p.metrics.map((m) => `
      <div class="admin-stat"><span>${escapeHTML(m.label)}</span><strong>${escapeHTML(m.value)}</strong></div>
    `).join("");
    $("#pfStack").innerHTML = p.stack.map((s) => `<span class="chip">${escapeHTML(s)}</span>`).join("");
    openModal("portfolioModal");
  }

  // Lookbook Masonry Gallery & Lightbox
  function renderLookbook() {
    const grid = $("#lookbookGrid");
    grid.innerHTML = DATA.lookbook.map((img, i) => `
      <figure class="gallery-item" data-lb-index="${i}">
        <img src="${escapeHTML(img.src)}" alt="${escapeHTML(img.title)}" loading="lazy">
        <figcaption class="gallery-caption">
          <strong>${escapeHTML(img.title)}</strong>
          <span>${escapeHTML(img.caption)}</span>
        </figcaption>
      </figure>
    `).join("");

    $$("[data-lb-index]", grid).forEach((el) => {
      el.addEventListener("click", () => openLightbox(DATA.lookbook, Number(el.dataset.lbIndex)));
    });

    // Wire standalone lightbox triggers (hero collage & about gallery)
    $$("[data-lightbox-src]").forEach((el) => {
      el.style.cursor = "zoom-in";
      el.addEventListener("click", () => {
        const items = [{
          src: el.dataset.lightboxSrc,
          title: el.dataset.lightboxTitle || "Studio Snapshot",
          caption: el.dataset.lightboxCaption || ""
        }, ...DATA.lookbook];
        openLightbox(items, 0);
      });
    });
  }

  function openLightbox(items, idx) {
    state.lightboxItems = items;
    state.lightboxIdx = idx;
    updateLightbox();
    $("#lightbox").classList.add("open");
    $("#lightbox").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function updateLightbox() {
    const item = state.lightboxItems[state.lightboxIdx];
    if (!item) return;
    $("#lightboxImg").src = item.src;
    $("#lightboxImg").alt = item.title;
    $("#lightboxTitle").textContent = `${item.title} (${state.lightboxIdx + 1}/${state.lightboxItems.length})`;
    $("#lightboxCaption").textContent = item.caption || "";
  }

  function closeLightbox() {
    $("#lightbox").classList.remove("open");
    $("#lightbox").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function initLightbox() {
    $("#closeLightboxBtn").addEventListener("click", closeLightbox);
    $("#lightboxPrev").addEventListener("click", () => {
      state.lightboxIdx = (state.lightboxIdx - 1 + state.lightboxItems.length) % state.lightboxItems.length;
      updateLightbox();
    });
    $("#lightboxNext").addEventListener("click", () => {
      state.lightboxIdx = (state.lightboxIdx + 1) % state.lightboxItems.length;
      updateLightbox();
    });
    $("#lightbox").addEventListener("click", (e) => {
      if (e.target === $("#lightbox")) closeLightbox();
    });
  }

  // Team
  function renderTeam() {
    $("#teamGrid").innerHTML = DATA.team.map((m) => `
      <article class="team-card">
        <div class="team-photo">
          <img src="${escapeHTML(m.image)}" alt="${escapeHTML(m.name)}" loading="lazy">
        </div>
        <div class="team-body">
          <h3>${escapeHTML(m.name)}</h3>
          <div class="team-role">${escapeHTML(m.role)}</div>
          <p>${escapeHTML(m.bio)}</p>
        </div>
      </article>
    `).join("");
  }

  // Interactive Project Estimator
  function initEstimator() {
    $$("#estType .est-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("#estType .est-opt").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.estimator.type = btn.dataset.value;
        state.estimator.basePrice = Number(btn.dataset.price);
        state.estimator.baseWeeks = Number(btn.dataset.weeks);
        renderEstimator();
      });
    });

    $("#estPages").addEventListener("input", (e) => {
      state.estimator.pages = Number(e.target.value);
      renderEstimator();
    });

    $$("#estAddons .est-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.classList.toggle("active");
        const name = btn.dataset.addon;
        const price = Number(btn.dataset.price);
        const weeks = Number(btn.dataset.weeks);
        const exists = state.estimator.addons.findIndex((a) => a.name === name);
        if (exists >= 0) state.estimator.addons.splice(exists, 1);
        else state.estimator.addons.push({ name, price, weeks });
        renderEstimator();
      });
    });

    $$("#estPace .est-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("#estPace .est-opt").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.estimator.paceMult = Number(btn.dataset.mult);
        renderEstimator();
      });
    });

    $("#sendEstimateBtn").addEventListener("click", () => {
      const { total, weeks } = calcEstimate();
      const addonsList = state.estimator.addons.map((a) => a.name).join(", ") || "None";
      $("#cService").value = "Custom Quote";
      $("#cBudget").value = total < 1500 ? "$500 – $1,500" : total <= 5000 ? "$1,500 – $5,000" : "$5,000+";
      $("#cMessage").value = `Custom Estimate Request:\n- Project: ${state.estimator.type}\n- Pages/Screens: ${state.estimator.pages}\n- Add-ons: ${addonsList}\n- Estimated Investment: ${formatMoney(total)} (~${weeks} weeks)`;
      $("#contact").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => $("#cName").focus(), 450);
    });

    renderEstimator();
  }

  function calcEstimate() {
    const pageCost = Math.max(0, state.estimator.pages - 1) * 150;
    const addonsCost = state.estimator.addons.reduce((s, a) => s + a.price, 0);
    const addonsWeeks = state.estimator.addons.reduce((s, a) => s + a.weeks, 0);
    const subtotal = state.estimator.basePrice + pageCost + addonsCost;
    const total = Math.round(subtotal * state.estimator.paceMult);
    const rawWeeks = state.estimator.baseWeeks + Math.floor(state.estimator.pages / 4) + addonsWeeks;
    const weeks = state.estimator.paceMult > 1 ? Math.max(1, Math.round(rawWeeks * 0.65)) : rawWeeks;
    return { pageCost, addonsCost, total, weeks };
  }

  function renderEstimator() {
    const { pageCost, total, weeks } = calcEstimate();
    $("#estPagesVal").textContent = `${state.estimator.pages} page${state.estimator.pages === 1 ? "" : "s"}`;
    $("#estTotal").textContent = formatMoney(total);
    $("#estTimeline").textContent = `Est. ${weeks} week${weeks === 1 ? "" : "s"} to launch`;

    const rows = [
      { label: `Base (${state.estimator.type})`, val: formatMoney(state.estimator.basePrice) },
      { label: `Pages (${state.estimator.pages})`, val: formatMoney(pageCost) }
    ];
    state.estimator.addons.forEach((a) => rows.push({ label: a.name, val: `+${formatMoney(a.price)}` }));
    if (state.estimator.paceMult > 1) rows.push({ label: "Priority Rush Multiplier", val: "×1.3" });

    $("#estBreakdown").innerHTML = rows.map((r) => `
      <div class="est-row"><span>${escapeHTML(r.label)}</span><strong>${escapeHTML(r.val)}</strong></div>
    `).join("");
  }

  // Testimonials Carousel
  function initTestimonials() {
    const dots = $("#testimonialDots");
    dots.innerHTML = DATA.testimonials.map((_, i) => `
      <button class="dot ${i === 0 ? "active" : ""}" type="button" aria-label="View testimonial ${i + 1}" data-dot="${i}"></button>
    `).join("");

    $$("[data-dot]", dots).forEach((d) => {
      d.addEventListener("click", () => {
        state.testimonialIdx = Number(d.dataset.dot);
        renderTestimonial();
      });
    });

    $("#prevTestimonial").addEventListener("click", () => {
      state.testimonialIdx = (state.testimonialIdx - 1 + DATA.testimonials.length) % DATA.testimonials.length;
      renderTestimonial();
    });
    $("#nextTestimonial").addEventListener("click", () => {
      state.testimonialIdx = (state.testimonialIdx + 1) % DATA.testimonials.length;
      renderTestimonial();
    });

    renderTestimonial();
  }

  function renderTestimonial() {
    const t = DATA.testimonials[state.testimonialIdx];
    $("#testimonialQuote").textContent = `“${t.quote}”`;
    $("#testimonialAvatar").src = t.avatar;
    $("#testimonialAvatar").alt = t.name;
    $("#testimonialName").textContent = t.name;
    $("#testimonialRole").textContent = t.role;
    $$("#testimonialDots .dot").forEach((d, i) => d.classList.toggle("active", i === state.testimonialIdx));
  }

  // FAQ Accordion
  function renderFAQ() {
    const list = $("#faqList");
    list.innerHTML = DATA.faqs.map((f, idx) => `
      <div class="faq-item ${idx === 0 ? "open" : ""}">
        <button class="faq-q" type="button" aria-expanded="${idx === 0}">
          ${escapeHTML(f.q)}
          <span>+</span>
        </button>
        <div class="faq-a" style="${idx === 0 ? "max-height:240px;" : ""}">
          <div class="faq-a-inner">${escapeHTML(f.a)}</div>
        </div>
      </div>
    `).join("");

    $$(".faq-q", list).forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.parentElement;
        const body = $(".faq-a", item);
        const isOpen = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
        body.style.maxHeight = isOpen ? `${body.scrollHeight}px` : "0";
      });
    });
  }

  // Contact Form & Newsletter
  function initForms() {
    $("#contactForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const nameEl = $("#cName");
      const emailEl = $("#cEmail");
      const msgEl = $("#cMessage");
      let valid = true;

      const setErr = (el, bad) => {
        el.closest(".field").classList.toggle("invalid", bad);
        if (bad) valid = false;
      };

      setErr(nameEl, !nameEl.value.trim());
      setErr(emailEl, !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim()));
      setErr(msgEl, msgEl.value.trim().length < 8);
      if (!valid) return;

      const btn = $("#contactSubmitBtn");
      btn.disabled = true;
      btn.textContent = "Sending brief...";

      const payload = {
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        service: $("#cService").value,
        budget: $("#cBudget").value,
        message: msgEl.value.trim()
      };

      const res = await apiRequest("/api/contact", { method: "POST", body: JSON.stringify(payload) });
      const inquiry = res.ok && res.data && res.data.inquiry
        ? res.data.inquiry
        : { ticket: "INQ-" + Math.random().toString(36).slice(2, 7).toUpperCase(), createdAt: new Date().toISOString(), ...payload };

      if (res.offline) {
        const list = loadJSON(STORAGE_KEYS.localInquiries, []);
        list.unshift(inquiry);
        saveJSON(STORAGE_KEYS.localInquiries, list);
      }

      const okBox = $("#contactSuccess");
      okBox.style.display = "block";
      okBox.textContent = `Brief received! Ticket ${inquiry.ticket} created. Our desk will reply to ${inquiry.email} within 2 business hours.`;
      e.target.reset();
      btn.disabled = false;
      btn.textContent = "Send Project Brief";
      toast(`Inquiry ${inquiry.ticket} submitted!`, "success");
    });

    $("#newsletterForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = $("#newsletterEmail").value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast("Please enter a valid email address.", "error");
        return;
      }
      const res = await apiRequest("/api/newsletter", { method: "POST", body: JSON.stringify({ email }) });
      if (res.ok && res.data && res.data.duplicate) {
        toast("You’re already subscribed to launch drops!", "default");
      } else {
        toast("Subscribed! Watch your inbox for fresh releases.", "success");
      }
      e.target.reset();
    });
  }

  // Owner Admin Console
  function initAdmin() {
    $("#openAdminBtn").addEventListener("click", () => {
      openModal("adminModal");
      loadAdminData();
    });
    $("#refreshAdminBtn").addEventListener("click", loadAdminData);
    $("#exportCsvBtn").addEventListener("click", async () => {
      const res = await apiRequest("/api/admin/overview");
      const orders = res.ok ? res.data.orders : loadJSON(STORAGE_KEYS.localOrders, []);
      if (!orders.length) {
        toast("No orders to export yet.", "error");
        return;
      }
      const rows = [["Order ID", "Customer", "Email", "Method", "Total USD", "Date"]];
      orders.forEach((o) => rows.push([o.id, o.customerName, o.email, o.paymentMethod, o.totalUSD, o.createdAt]));
      const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "mywebsite-orders.csv";
      a.click();
      URL.revokeObjectURL(url);
      toast("Exported orders CSV.", "success");
    });

    if (window.location.search.includes("admin")) {
      openModal("adminModal");
      loadAdminData();
    }
  }

  async function loadAdminData() {
    const res = await apiRequest("/api/admin/overview");
    const orders = res.ok ? res.data.orders : loadJSON(STORAGE_KEYS.localOrders, []);
    const inquiries = res.ok ? res.data.inquiries : loadJSON(STORAGE_KEYS.localInquiries, []);
    const subscribersCount = res.ok ? res.data.subscribersCount : 0;
    const revenue = orders.reduce((s, o) => s + Number(o.totalUSD || 0), 0);

    $("#adminStats").innerHTML = `
      <div class="admin-stat"><span>Total Revenue</span><strong>${formatMoney(revenue)}</strong></div>
      <div class="admin-stat"><span>Orders</span><strong>${orders.length}</strong></div>
      <div class="admin-stat"><span>Inquiries</span><strong>${inquiries.length}</strong></div>
      <div class="admin-stat"><span>Subscribers</span><strong>${subscribersCount}</strong></div>
    `;

    $("#adminOrdersBody").innerHTML = orders.length
      ? orders.map((o) => `<tr><td class="mono">${escapeHTML(o.id)}</td><td>${escapeHTML(o.customerName)}</td><td>${escapeHTML(o.paymentMethod)}</td><td class="mono">${formatMoney(o.totalUSD)}</td><td>${new Date(o.createdAt).toLocaleDateString()}</td></tr>`).join("")
      : `<tr><td colspan="5" style="text-align:center;color:var(--ink-subtle);">No orders yet. Add an item to cart and complete demo checkout to see live persistence!</td></tr>`;

    $("#adminInquiriesBody").innerHTML = inquiries.length
      ? inquiries.map((i) => `<tr><td class="mono">${escapeHTML(i.ticket)}</td><td>${escapeHTML(i.name)}</td><td>${escapeHTML(i.email)}</td><td>${escapeHTML(i.service)}</td><td>${escapeHTML(i.budget)}</td></tr>`).join("")
      : `<tr><td colspan="5" style="text-align:center;color:var(--ink-subtle);">No inquiries yet. Submit the contact form to test live storage.</td></tr>`;
  }

  // Modal & Drawer Helpers
  function openCart() {
    $("#backdrop").classList.add("open");
    $("#cartDrawer").classList.add("open");
    $("#cartDrawer").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    $("#cartDrawer").classList.remove("open");
    $("#cartDrawer").setAttribute("aria-hidden", "true");
    if (!$$(".modal.open").length) {
      $("#backdrop").classList.remove("open");
      document.body.style.overflow = "";
    }
  }

  function openModal(id) {
    const el = $("#" + id);
    if (!el) return;
    $("#backdrop").classList.add("open");
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const el = $("#" + id);
    if (!el) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
    if (!$("#cartDrawer").classList.contains("open") && !$$(".modal.open").length) {
      $("#backdrop").classList.remove("open");
      document.body.style.overflow = "";
    }
  }

  function closeAllOverlays() {
    closeCart();
    closeLightbox();
    $$(".modal.open").forEach((m) => {
      m.classList.remove("open");
      m.setAttribute("aria-hidden", "true");
    });
    $("#backdrop").classList.remove("open");
    document.body.style.overflow = "";
  }

  function initOverlays() {
    $("#backdrop").addEventListener("click", closeAllOverlays);
    $$("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllOverlays();
      if ($("#lightbox").classList.contains("open")) {
        if (e.key === "ArrowLeft") $("#lightboxPrev").click();
        if (e.key === "ArrowRight") $("#lightboxNext").click();
      }
    });
  }

  // Bootstrap
  function init() {
    initTheme();
    initCurrency();
    initNav();
    initOverlays();
    initStoreControls();
    initPortfolioControls();
    initCheckout();
    initLightbox();
    initEstimator();
    initTestimonials();
    initForms();
    initAdmin();

    renderStore();
    renderPortfolio();
    renderLookbook();
    renderTeam();
    renderFAQ();
    renderCart();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
