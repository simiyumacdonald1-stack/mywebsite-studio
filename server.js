/* ============================================================================
   MyWebsite Studio — Zero-Dependency Full-Stack Node.js Server
   Serves static frontend + REST API + Live/Sandbox Payment Gateways:
     - Safaricom M-Pesa Daraja (STK Push + Callback)
     - Paystack Checkout Initialize & Verify
     - Stripe Checkout Session
   Usage: node server.js (defaults to http://localhost:3000)
   ============================================================================ */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// Lightweight .env loader (zero external dependencies)
function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}
loadEnvFile();

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const STORE_FILE = path.join(DATA_DIR, "store.json");

const MPESA_ENV = (process.env.MPESA_ENV || "sandbox").toLowerCase();
const MPESA_BASE = MPESA_ENV === "production"
  ? "https://api.safaricom.co.ke"
  : "https://sandbox.safaricom.co.ke";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_FILE)) {
    const initial = { orders: [], inquiries: [], subscribers: [], paymentEvents: [] };
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2));
  }
}

function readStore() {
  ensureStore();
  try {
    const data = JSON.parse(fs.readFileSync(STORE_FILE, "utf8"));
    return {
      orders: data.orders || [],
      inquiries: data.inquiries || [],
      subscribers: data.subscribers || [],
      paymentEvents: data.paymentEvents || []
    };
  } catch {
    return { orders: [], inquiries: [], subscribers: [], paymentEvents: [] };
  }
}

function writeStore(data) {
  ensureStore();
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2));
}

function sendJSON(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function makeCode(prefix, len = 6) {
  return `${prefix}-${crypto.randomBytes(4).toString("hex").slice(0, len).toUpperCase()}`;
}

function normalizeKenyanPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("254") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) return "254" + digits.slice(1);
  if ((digits.startsWith("7") || digits.startsWith("1")) && digits.length === 9) return "254" + digits;
  return digits;
}

function paymentStatus() {
  const stripeLive = Boolean(process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes("your_"));
  const paystackLive = Boolean(process.env.PAYSTACK_SECRET_KEY && !process.env.PAYSTACK_SECRET_KEY.includes("your_"));
  const mpesaLive = Boolean(
    process.env.MPESA_CONSUMER_KEY &&
    process.env.MPESA_CONSUMER_SECRET &&
    process.env.MPESA_PASSKEY &&
    !process.env.MPESA_CONSUMER_KEY.includes("your_")
  );
  return {
    stripe: { configured: stripeLive, mode: stripeLive ? (process.env.STRIPE_SECRET_KEY.startsWith("sk_live_") ? "live" : "test") : "sandbox-sim" },
    paystack: { configured: paystackLive, mode: paystackLive ? (process.env.PAYSTACK_SECRET_KEY.startsWith("sk_live_") ? "live" : "test") : "sandbox-sim" },
    mpesa: { configured: mpesaLive, env: MPESA_ENV, mode: mpesaLive ? MPESA_ENV : "sandbox-sim", testShortcode: "174379" }
  };
}

// --- Safaricom M-Pesa Daraja Helpers ---
function darajaTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
}

async function getDarajaToken() {
  const auth = Buffer.from(`${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`).toString("base64");
  const resp = await fetch(`${MPESA_BASE}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` }
  });
  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(`Daraja OAuth failed (${resp.status}): ${txt}`);
  }
  const data = await resp.json();
  return data.access_token;
}

async function handleApi(req, res, pathname, url) {
  if (req.method === "OPTIONS") {
    return sendJSON(res, 204, {});
  }

  if (pathname === "/api/health" && req.method === "GET") {
    return sendJSON(res, 200, { status: "ok", timestamp: new Date().toISOString(), payments: paymentStatus() });
  }

  if (pathname === "/api/payments/config" && req.method === "GET") {
    return sendJSON(res, 200, { ok: true, gateways: paymentStatus() });
  }

  // --- M-Pesa Daraja STK Push ---
  if (pathname === "/api/payments/mpesa/stkpush" && req.method === "POST") {
    try {
      const body = await readBody(req);
      const phone = normalizeKenyanPhone(body.phone || "254708374149");
      const amountKES = Math.max(1, Math.round(Number(body.amountKES) || 1));
      const accountRef = String(body.orderId || makeCode("MWS", 6)).slice(0, 12);
      const cfg = paymentStatus().mpesa;

      if (!cfg.configured) {
        return sendJSON(res, 200, {
          ok: true,
          simulated: true,
          mode: "sandbox-sim",
          provider: "Safaricom M-Pesa Daraja",
          phone,
          amountKES,
          checkoutRequestId: "ws_CO_TEST_" + crypto.randomBytes(6).toString("hex").toUpperCase(),
          customerMessage: "Sandbox simulation: add MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET & MPESA_PASSKEY to trigger a real Daraja STK Push."
        });
      }

      const token = await getDarajaToken();
      const shortcode = process.env.MPESA_SHORTCODE || "174379";
      const timestamp = darajaTimestamp();
      const password = Buffer.from(`${shortcode}${process.env.MPESA_PASSKEY}${timestamp}`).toString("base64");
      const callbackUrl = process.env.MPESA_CALLBACK_URL || `https://${req.headers.host}/api/payments/mpesa/callback`;

      const stkRes = await fetch(`${MPESA_BASE}/mpesa/stkpush/v1/processrequest`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          BusinessShortCode: shortcode,
          Password: password,
          Timestamp: timestamp,
          TransactionType: "CustomerPayBillOnline",
          Amount: amountKES,
          PartyA: phone,
          PartyB: shortcode,
          PhoneNumber: phone,
          CallBackURL: callbackUrl,
          AccountReference: accountRef,
          TransactionDesc: `MyWebsite Studio ${accountRef}`
        })
      });

      const stkData = await stkRes.json();
      if (!stkRes.ok) {
        return sendJSON(res, 400, { ok: false, error: stkData.errorMessage || "M-Pesa STK Push failed", details: stkData });
      }
      return sendJSON(res, 200, {
        ok: true,
        simulated: false,
        mode: MPESA_ENV,
        checkoutRequestId: stkData.CheckoutRequestID,
        merchantRequestId: stkData.MerchantRequestID,
        customerMessage: stkData.CustomerMessage
      });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

  // --- M-Pesa Daraja Callback Webhook ---
  if (pathname === "/api/payments/mpesa/callback" && req.method === "POST") {
    try {
      const body = await readBody(req);
      const store = readStore();
      const stk = body?.Body?.stkCallback || {};
      const checkoutId = stk.CheckoutRequestID;
      const resultCode = stk.ResultCode;

      store.paymentEvents.unshift({
        provider: "mpesa",
        checkoutRequestId: checkoutId,
        resultCode,
        resultDesc: stk.ResultDesc,
        receivedAt: new Date().toISOString()
      });

      if (checkoutId) {
        const order = store.orders.find((o) => o.paymentRef === checkoutId);
        if (order) {
          order.status = resultCode === 0 ? "paid" : "payment-failed";
          order.paymentMeta = stk.CallbackMetadata || null;
        }
      }
      writeStore(store);
      return sendJSON(res, 200, { ResultCode: 0, ResultDesc: "Accepted" });
    } catch {
      return sendJSON(res, 200, { ResultCode: 0, ResultDesc: "Accepted" });
    }
  }

  // --- Paystack Initialize Checkout ---
  if (pathname === "/api/payments/paystack/initialize" && req.method === "POST") {
    try {
      const body = await readBody(req);
      const email = String(body.email || "").trim();
      if (!isValidEmail(email)) return sendJSON(res, 400, { ok: false, error: "Valid email required." });
      const currency = (body.currency === "KES" || body.currency === "USD" || body.currency === "NGN") ? body.currency : "KES";
      const amountSubunits = Math.max(100, Math.round((Number(body.amount) || 1) * 100));
      const reference = body.orderId || makeCode("PSTK", 8);
      const cfg = paymentStatus().paystack;

      if (!cfg.configured) {
        return sendJSON(res, 200, {
          ok: true,
          simulated: true,
          mode: "sandbox-sim",
          provider: "Paystack",
          reference,
          message: "Sandbox simulation: add PAYSTACK_SECRET_KEY (sk_test_...) to launch real Paystack checkout."
        });
      }

      const resp = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          amount: amountSubunits,
          currency,
          reference,
          callback_url: body.callbackUrl || `https://${req.headers.host}/?payment=success&ref=${reference}`
        })
      });
      const data = await resp.json();
      if (!resp.ok || !data.status) {
        return sendJSON(res, 400, { ok: false, error: data.message || "Paystack initialize failed" });
      }
      return sendJSON(res, 200, {
        ok: true,
        simulated: false,
        mode: cfg.mode,
        reference: data.data.reference,
        authorizationUrl: data.data.authorization_url
      });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

  // --- Paystack Verify Transaction ---
  if (pathname === "/api/payments/paystack/verify" && req.method === "GET") {
    const ref = url.searchParams.get("reference");
    if (!ref) return sendJSON(res, 400, { ok: false, error: "reference required" });
    if (!paymentStatus().paystack.configured) {
      return sendJSON(res, 200, { ok: true, simulated: true, status: "success", reference: ref });
    }
    try {
      const resp = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`, {
        headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` }
      });
      const data = await resp.json();
      return sendJSON(res, 200, { ok: Boolean(data.status), status: data.data?.status, data: data.data });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

  // --- Stripe Checkout Session ---
  if (pathname === "/api/payments/stripe/checkout" && req.method === "POST") {
    try {
      const body = await readBody(req);
      const email = String(body.email || "").trim();
      const amountCents = Math.max(50, Math.round((Number(body.totalUSD) || 1) * 100));
      const orderId = body.orderId || makeCode("MWS", 6);
      const cfg = paymentStatus().stripe;

      if (!cfg.configured) {
        return sendJSON(res, 200, {
          ok: true,
          simulated: true,
          mode: "sandbox-sim",
          provider: "Stripe",
          sessionId: "cs_test_" + crypto.randomBytes(6).toString("hex"),
          message: "Sandbox simulation: add STRIPE_SECRET_KEY (sk_test_...) to redirect to real Stripe Checkout."
        });
      }

      const origin = body.origin || `https://${req.headers.host}`;
      const form = new URLSearchParams();
      form.append("mode", "payment");
      form.append("success_url", `${origin}/?payment=success&order=${encodeURIComponent(orderId)}`);
      form.append("cancel_url", `${origin}/?payment=cancelled`);
      if (isValidEmail(email)) form.append("customer_email", email);
      form.append("line_items[0][price_data][currency]", "usd");
      form.append("line_items[0][price_data][product_data][name]", `MyWebsite Studio Order ${orderId}`);
      form.append("line_items[0][price_data][unit_amount]", String(amountCents));
      form.append("line_items[0][quantity]", "1");
      form.append("metadata[orderId]", orderId);

      const resp = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: form.toString()
      });
      const data = await resp.json();
      if (!resp.ok) {
        return sendJSON(res, 400, { ok: false, error: data.error?.message || "Stripe session failed" });
      }
      return sendJSON(res, 200, {
        ok: true,
        simulated: false,
        mode: cfg.mode,
        sessionId: data.id,
        url: data.url
      });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

  // --- Orders ---
  if (pathname === "/api/orders" && req.method === "POST") {
    try {
      const body = await readBody(req);
      if (!body.customerName || !isValidEmail(body.email) || !Array.isArray(body.items) || !body.items.length) {
        return sendJSON(res, 400, { error: "Missing required order details." });
      }
      const store = readStore();
      const order = {
        id: makeCode("MWS", 6),
        customerName: String(body.customerName).slice(0, 120),
        email: String(body.email).trim().slice(0, 160),
        phone: String(body.phone || "").slice(0, 40),
        paymentMethod: String(body.paymentMethod || "Card (Stripe)").slice(0, 50),
        paymentRef: body.paymentRef ? String(body.paymentRef).slice(0, 120) : null,
        currency: String(body.currency || "USD").slice(0, 8),
        promoCode: body.promoCode ? String(body.promoCode).slice(0, 30) : null,
        items: body.items.slice(0, 30),
        subtotalUSD: Number(body.subtotalUSD) || 0,
        discountUSD: Number(body.discountUSD) || 0,
        totalUSD: Number(body.totalUSD) || 0,
        status: String(body.status || "pending-payment"),
        createdAt: new Date().toISOString()
      };
      store.orders.unshift(order);
      writeStore(store);
      return sendJSON(res, 201, { ok: true, order });
    } catch (err) {
      return sendJSON(res, 400, { error: err.message });
    }
  }

  // --- Contact ---
  if (pathname === "/api/contact" && req.method === "POST") {
    try {
      const body = await readBody(req);
      if (!body.name || !isValidEmail(body.email) || !body.message) {
        return sendJSON(res, 400, { error: "Name, valid email, and message are required." });
      }
      const store = readStore();
      const inquiry = {
        ticket: makeCode("INQ", 5),
        name: String(body.name).slice(0, 120),
        email: String(body.email).trim().slice(0, 160),
        service: String(body.service || "General").slice(0, 80),
        budget: String(body.budget || "Not specified").slice(0, 60),
        message: String(body.message).slice(0, 3000),
        createdAt: new Date().toISOString()
      };
      store.inquiries.unshift(inquiry);
      writeStore(store);
      return sendJSON(res, 201, { ok: true, inquiry });
    } catch (err) {
      return sendJSON(res, 400, { error: err.message });
    }
  }

  // --- Newsletter ---
  if (pathname === "/api/newsletter" && req.method === "POST") {
    try {
      const body = await readBody(req);
      if (!isValidEmail(body.email)) {
        return sendJSON(res, 400, { error: "Valid email is required." });
      }
      const email = body.email.trim().toLowerCase();
      const store = readStore();
      if (store.subscribers.some((s) => s.email === email)) {
        return sendJSON(res, 200, { ok: true, duplicate: true });
      }
      store.subscribers.unshift({ email, createdAt: new Date().toISOString() });
      writeStore(store);
      return sendJSON(res, 201, { ok: true, duplicate: false });
    } catch (err) {
      return sendJSON(res, 400, { error: err.message });
    }
  }

  // --- Admin Overview ---
  if (pathname === "/api/admin/overview" && req.method === "GET") {
    const token = process.env.ADMIN_TOKEN;
    if (token && !token.includes("replace_with")) {
      const supplied = (req.headers.authorization || "").replace(/^Bearer\s+/i, "") || url.searchParams.get("token");
      if (supplied !== token) return sendJSON(res, 401, { error: "Unauthorized" });
    }
    const store = readStore();
    return sendJSON(res, 200, {
      orders: store.orders.slice(0, 100),
      inquiries: store.inquiries.slice(0, 100),
      subscribersCount: store.subscribers.length,
      paymentEvents: store.paymentEvents.slice(0, 30),
      gateways: paymentStatus()
    });
  }

  return sendJSON(res, 404, { error: "API endpoint not found." });
}

function serveStatic(req, res, pathname) {
  let relPath = decodeURIComponent(pathname === "/" ? "/index.html" : pathname);
  if (relPath.startsWith("/data/") || relPath.startsWith("/.") || relPath === "/server.js" || relPath === "/package.json") {
    res.writeHead(403, { "Content-Type": "text/plain" });
    return res.end("Forbidden");
  }

  const safePath = path.normalize(path.join(ROOT_DIR, relPath));
  if (!safePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    return res.end("Forbidden");
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("404 Not Found");
    }

    const ext = path.extname(safePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const isMedia = /\.(jpg|jpeg|png|webp|svg|ico)$/.test(ext);

    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": isMedia ? "public, max-age=604800" : "no-cache",
      "X-Content-Type-Options": "nosniff"
    });
    fs.createReadStream(safePath).pipe(res);
  });
}

ensureStore();

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname.startsWith("/api/")) {
    return handleApi(req, res, url.pathname, url);
  }
  return serveStatic(req, res, url.pathname);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`MyWebsite Studio server running live at http://localhost:${PORT}`);
});
