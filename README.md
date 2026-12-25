# MyWebsite Studio — Full-Stack Digital Agency & Storefront

A complete, responsive, production-ready web project featuring **30 local high-resolution photographs**, a shoppable digital store with shopping cart & promo codes, multi-currency pricing (**USD / KES / EUR**), downloadable invoices, portfolio case studies, a full-screen keyboard lightbox gallery, an interactive project estimator, a Node.js REST API backend, and an Owner Console dashboard.

## What's Inside

```text
mywebsite/
├── index.html          # Semantic HTML5 markup, SEO & Open Graph tags, modals & drawers
├── styles.css          # Vanilla CSS editorial design system (Light + Dark mode)
├── data.js             # Catalog of products, services, portfolio, lookbook, team & FAQs
├── app.js              # Cart, checkout, promo codes, filters, lightbox, estimator & API
├── server.js           # Zero-dependency Node.js static + REST API server
├── package.json        # Start scripts (requires Node.js 18+)
├── .env.example        # Ready-to-wire keys for Stripe, Paystack, M-Pesa & SMTP
├── robots.txt          # Search engine crawl rules
├── sitemap.xml         # SEO sitemap
├── data/store.json     # Auto-created JSON store for orders, inquiries & subscribers
└── assets/
    ├── favicon.svg     # Vector brand icon
    └── images/         # 30 verified local high-resolution JPEG photographs
```

## Quick Start (Zero `npm install` Needed)

```bash
cd mywebsite
node server.js
```

Open **http://localhost:3000** in your browser.

## Interactive Features Included

- **Digital Storefront & Cart**: Filter by category, live search, select license tiers (`Standard`, `Developer`, `Agency Unlimited`), adjust quantities, apply promo codes (`LAUNCH20`, `STUDIO10`, `BUNDLE30`), and download HTML invoices right after checkout.
- **Multi-Currency Switcher**: Instant live conversion across `USD $`, `KES KSh`, and `EUR €`.
- **Portfolio Case Studies**: 8 featured projects with filters and detail modals (metrics, stack, one-click *Request Similar Build*).
- **30-Photo Lookbook & Lightbox**: Editorial masonry archive with full-screen keyboard navigation (`←`, `→`, `Esc`).
- **Instant Project Estimator**: Interactive quote calculator that dynamically updates cost/timeline and pre-fills the Contact form.
- **Contact Form & Newsletter**: Full validation backed by `POST /api/contact` and `POST /api/newsletter` with ticket IDs.
- **Owner Console (`?admin` or footer link)**: Live revenue stats, orders table, inquiries table, and one-click CSV export.
- **Light / Dark Mode**: Smooth persistent theme toggle.

## How to Sell Live (Production Checklist)

1. **Customize Brand & Prices**: Edit `data.js` to replace product titles, prices, promo codes, team bios, and case studies. Swap photos inside `assets/images/` using the same filenames.
2. **Protect the Owner Console**: Add authentication middleware in `server.js` using `ADMIN_TOKEN` from `.env` before exposing `/api/admin/overview` publicly.
3. **Wire Real Payments**: Connect `POST /api/orders` in `server.js` to your live gateway using keys from `.env.example` (Stripe Checkout, Paystack Initialize Transaction, or Safaricom M-Pesa Daraja STK Push).
4. **Deploy Live**:
   - **Full-Stack (with API & JSON/DB persistence)**: Deploy to Render, Railway, Fly.io, or a VPS with `node server.js`.
   - **Static Only**: Drag and drop the folder onto Netlify, Vercel, or GitHub Pages (`app.js` gracefully falls back to `localStorage` automatically!).
5. **Update SEO URLs**: Replace `https://yourdomain.com` inside `sitemap.xml` and `robots.txt`.
