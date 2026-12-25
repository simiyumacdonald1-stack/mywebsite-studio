/* ============================================================================
   MyWebsite Studio — Structured Catalog & Editorial Content
   All imagery references local verified assets inside assets/images/.
   ============================================================================ */

window.STUDIO_DATA = {
  currencies: {
    USD: { symbol: "$", rate: 1, decimals: 0 },
    KES: { symbol: "KSh ", rate: 129, decimals: 0 },
    EUR: { symbol: "€", rate: 0.92, decimals: 0 }
  },

  promoCodes: {
    LAUNCH20: { percent: 20, label: "20% Launch Discount" },
    STUDIO10: { percent: 10, label: "10% Returning Client" },
    BUNDLE30: { percent: 30, label: "30% Agency Bundle" }
  },

  products: [
    {
      id: "prod-agency-pro",
      title: "MyWebsite Agency Pro Suite",
      category: "Templates",
      tag: "BESTSELLER",
      price: 79,
      compareAt: 119,
      rating: "4.9",
      sales: 642,
      image: "assets/images/product-starter.jpg",
      description: "Complete multi-section studio & digital agency storefront with cart, estimator, dark mode, SEO markup, and Node.js order backend.",
      features: ["HTML5 / CSS3 / Vanilla JS", "Zero-Dependency Node API", "Light & Dark Themes", "Invoice Generator", "SEO & OpenGraph Ready"],
      tiers: [
        { name: "Standard", mult: 1, note: "1 commercial site" },
        { name: "Developer", mult: 1.8, note: "Up to 5 client sites" },
        { name: "Agency Unlimited", mult: 3.1, note: "Unlimited + Figma source" }
      ]
    },
    {
      id: "prod-atlas-uikit",
      title: "Atlas Design System & UI Kit",
      category: "UI Kits",
      tag: "NEW",
      price: 59,
      compareAt: 89,
      rating: "4.9",
      sales: 418,
      image: "assets/images/product-uikit.jpg",
      description: "Over 240 accessible UI components, color variables, responsive grid tokens, and marketing blocks crafted for SaaS and agency teams.",
      features: ["240+ Components", "Auto-Layout Figma File", "CSS Token Stylesheet", "WCAG AA Contrast", "Free Lifetime Updates"],
      tiers: [
        { name: "Solo", mult: 1, note: "1 designer seat" },
        { name: "Team", mult: 2.0, note: "Up to 6 seats" },
        { name: "Enterprise", mult: 3.5, note: "Org-wide license" }
      ]
    },
    {
      id: "prod-kilimani-shop",
      title: "Nordic Commerce Storefront",
      category: "E-Commerce",
      tag: "POPULAR",
      price: 129,
      compareAt: 189,
      rating: "5.0",
      sales: 289,
      image: "assets/images/product-shop.jpg",
      description: "Conversion-tuned e-commerce template featuring variant pickers, slide-out cart, promo engine, M-Pesa/Stripe checkout hooks, and order tracking.",
      features: ["Multi-Currency Engine", "Promo Code System", "Mobile Drawer Cart", "M-Pesa / Stripe Hooks", "CSV Order Export"],
      tiers: [
        { name: "Single Store", mult: 1, note: "1 live storefront" },
        { name: "Multi-Brand", mult: 1.9, note: "Up to 5 stores" },
        { name: "White-Label", mult: 3.2, note: "Resale agency license" }
      ]
    },
    {
      id: "prod-pulse-saas",
      title: "Pulse SaaS Analytics Template",
      category: "Templates",
      tag: "HOT",
      price: 89,
      compareAt: 129,
      rating: "4.8",
      sales: 356,
      image: "assets/images/product-analytics.jpg",
      description: "High-trust SaaS landing page and interactive product tour built for analytics, fintech, and B2B software startups raising or scaling.",
      features: ["Pricing Toggle Matrix", "Changelog & Docs Layout", "Interactive ROI Calc", "Lead Capture API", "Sub-Second Load"],
      tiers: [
        { name: "Standard", mult: 1, note: "1 startup product" },
        { name: "Growth", mult: 1.75, note: "Up to 3 products" },
        { name: "Extended", mult: 2.9, note: "SaaS reseller rights" }
      ]
    },
    {
      id: "prod-apex-fintech",
      title: "Apex Fintech Web & App UI",
      category: "UI Kits",
      tag: "PRO",
      price: 149,
      compareAt: 219,
      rating: "4.9",
      sales: 194,
      image: "assets/images/portfolio-fintech.jpg",
      description: "Executive-grade banking dashboard, wallet flows, card management, and mobile screens modeled on our highest-converting client build.",
      features: ["Web & Mobile Screens", "Clean Light/Dark Charts", "Transaction Filters", "Onboarding Flows", "Documentation Included"],
      tiers: [
        { name: "Standard", mult: 1, note: "1 fintech project" },
        { name: "Commercial", mult: 2.1, note: "Up to 5 projects" },
        { name: "Unlimited", mult: 3.4, note: "Unlimited builds" }
      ]
    },
    {
      id: "prod-fashion-lookbook",
      title: "Atelier Fashion & Lifestyle Shop",
      category: "E-Commerce",
      tag: "CURATED",
      price: 99,
      compareAt: 149,
      rating: "4.9",
      sales: 231,
      image: "assets/images/portfolio-ecommerce.jpg",
      description: "Editorial lookbook storefront built for apparel, skincare, jewelry, and home goods brands that sell through visual storytelling.",
      features: ["Full-Bleed Lookbook", "Size & Swatch Selector", "Quick-Shop Modal", "Instagram Gallery Grid", "Fast Lazy Loading"],
      tiers: [
        { name: "Single Brand", mult: 1, note: "1 storefront" },
        { name: "Studio Pack", mult: 1.8, note: "Up to 5 brands" },
        { name: "Agency", mult: 3.0, note: "Unlimited resale" }
      ]
    },
    {
      id: "prod-mobile-starter",
      title: "Mobile Product Launch Kit",
      category: "Templates",
      tag: "FAST",
      price: 49,
      compareAt: 79,
      rating: "4.8",
      sales: 512,
      image: "assets/images/portfolio-mobile.jpg",
      description: "Showcase your iOS or Android app with bold device framing, feature reels, waitlist capture, press kit, and App Store conversion CTAs.",
      features: ["Waitlist Backend", "App Store Badges", "Feature Showcase Grid", "Press Kit Section", "Zero Build Step"],
      tiers: [
        { name: "Indie App", mult: 1, note: "1 app launch" },
        { name: "Studio", mult: 1.6, note: "Up to 5 apps" },
        { name: "Unlimited", mult: 2.8, note: "All future apps" }
      ]
    },
    {
      id: "prod-turnkey-launch",
      title: "Turnkey Live Launch Package",
      category: "Services",
      tag: "DONE-FOR-YOU",
      price: 690,
      compareAt: 950,
      rating: "5.0",
      sales: 87,
      image: "assets/images/service-tech.jpg",
      description: "Our engineers brand, customize, load your photography, wire live payments (Stripe/M-Pesa), configure custom domain + SSL, and deploy in 5 days.",
      features: ["Full Custom Branding", "Payment Gateway Wiring", "Domain, DNS & SSL", "SEO + Speed Tuning", "30-Day Support SLA"],
      tiers: [
        { name: "Launch", mult: 1, note: "5-day delivery" },
        { name: "Growth Store", mult: 1.65, note: "Full shop + emails" },
        { name: "Enterprise", mult: 2.6, note: "Dedicated engineer" }
      ]
    }
  ],

  portfolio: [
    {
      id: "pf-apex",
      title: "Apex Bank Digital Platform",
      category: "UI Design",
      featured: true,
      subtitle: "Unified wealth dashboard and mobile banking experience",
      image: "assets/images/portfolio-fintech.jpg",
      description: "We redesigned Apex Bank’s consumer web and mobile banking suites around radical clarity—replacing cluttered legacy tables with scannable balances, real-time spending analytics, and two-tap transfers.",
      metrics: [
        { label: "Onboarding Lift", value: "+48%" },
        { label: "Support Tickets", value: "-36%" },
        { label: "Page Load", value: "0.7s" }
      ],
      stack: ["Figma Design System", "React", "TypeScript", "REST API", "WCAG AA"]
    },
    {
      id: "pf-kilimani",
      title: "Kilimani & Co. Commerce",
      category: "E-Commerce",
      featured: false,
      subtitle: "Multi-currency online flagship with M-Pesa Express",
      image: "assets/images/portfolio-ecommerce.jpg",
      description: "An editorial direct-to-consumer storefront built for rapid mobile checkout, instant STK push payments, and rich product lookbooks across East Africa and Europe.",
      metrics: [
        { label: "Checkout Conv.", value: "4.6%" },
        { label: "Mobile Revenue", value: "74%" },
        { label: "Uptime", value: "99.99%" }
      ],
      stack: ["HTML/CSS/JS", "Node.js", "M-Pesa Daraja", "Stripe", "CDN Edge"]
    },
    {
      id: "pf-savanna",
      title: "Savanna Horizons Safaris",
      category: "Web Dev",
      featured: false,
      subtitle: "Visual booking platform for boutique Kenyan retreats",
      image: "assets/images/portfolio-travel.jpg",
      description: "High-resolution wildlife photography meets frictionless itinerary builders and deposit bookings—helping independent lodge operators capture direct international bookings without commission drains.",
      metrics: [
        { label: "Direct Bookings", value: "+112%" },
        { label: "Avg Session", value: "4m 18s" },
        { label: "SEO Traffic", value: "3.1×" }
      ],
      stack: ["Responsive Web", "Booking Engine", "Multi-Currency", "Schema SEO"]
    },
    {
      id: "pf-northline",
      title: "Northline Metrics SaaS",
      category: "SaaS",
      featured: false,
      subtitle: "Real-time revenue & cohort analytics workspace",
      image: "assets/images/portfolio-saas.jpg",
      description: "Designed and engineered a crisp B2B analytics workspace giving growth teams instant MRR forecasts, churn alerts, and shareable investor reports.",
      metrics: [
        { label: "Trial → Paid", value: "+31%" },
        { label: "Active Teams", value: "1,400+" },
        { label: "Query Time", value: "140ms" }
      ],
      stack: ["TypeScript", "Node.js", "PostgreSQL", "SVG Charts", "SSO Auth"]
    },
    {
      id: "pf-brewhouse",
      title: "Roast & Brewhouse Ordering",
      category: "Web Dev",
      featured: false,
      subtitle: "Table-side QR menu and specialty coffee subscriptions",
      image: "assets/images/portfolio-restaurant.jpg",
      description: "Warm editorial hospitality website coupled with recurring whole-bean subscriptions and instant WhatsApp pickup notifications.",
      metrics: [
        { label: "Subscribers", value: "920+" },
        { label: "Repeat Rate", value: "68%" },
        { label: "Order Time", value: "28s" }
      ],
      stack: ["PWA", "Subscriptions", "WhatsApp API", "POS Sync"]
    },
    {
      id: "pf-atelier",
      title: "Maison Atelier Showroom",
      category: "E-Commerce",
      featured: false,
      subtitle: "Minimalist retail flagship & lookbook archive",
      image: "assets/images/portfolio-fashion.jpg",
      description: "Translated an architectural brick-and-mortar fashion showroom into an effortless online shopping experience with editorial campaign pages.",
      metrics: [
        { label: "Avg Order Val", value: "+27%" },
        { label: "Return Rate", value: "-19%" },
        { label: "Lighthouse", value: "99/100" }
      ],
      stack: ["Vanilla JS", "Lookbook CMS", "Stripe", "Image Pipeline"]
    },
    {
      id: "pf-solaris",
      title: "Solaris Wellness & Studio",
      category: "UI Design",
      featured: false,
      subtitle: "Calm telehealth & movement class booking app",
      image: "assets/images/portfolio-wellness.jpg",
      description: "Crafted a serene mobile-first experience combining virtual coaching bookings, membership plans, and guided session libraries.",
      metrics: [
        { label: "Retention", value: "84%" },
        { label: "App Rating", value: "4.9★" },
        { label: "Daily Classes", value: "120+" }
      ],
      stack: ["Mobile UI", "Membership API", "Video Streams", "Calendar Sync"]
    },
    {
      id: "pf-kinetik",
      title: "Kinetik Mobile Companion",
      category: "SaaS",
      featured: true,
      subtitle: "Launch microsite and companion app design language",
      image: "assets/images/portfolio-mobile.jpg",
      description: "Built the full launch presence and interactive prototype system for Kinetik’s cross-platform productivity app—generating 18,000+ waitlist signups in 14 days.",
      metrics: [
        { label: "Waitlist Signups", value: "18.4k" },
        { label: "Launch Day Rank", value: "#2" },
        { label: "Conversion", value: "19.2%" }
      ],
      stack: ["Interactive Web", "Design Tokens", "Analytics", "Email Flows"]
    }
  ],

  lookbook: [
    { src: "assets/images/gallery-coding.jpg", title: "Frontend Architecture", caption: "Writing clean semantic HTML, CSS, and interactive JS" },
    { src: "assets/images/gallery-studio-1.jpg", title: "Main Engineering Floor", caption: "Bright daylight space built for collaborative launches" },
    { src: "assets/images/gallery-design.jpg", title: "Visual Identity Systems", caption: "Balancing color swatches, spacing, and typography" },
    { src: "assets/images/gallery-workspace.jpg", title: "Cross-Functional Sprints", caption: "Product, engineering, and design working side by side" },
    { src: "assets/images/gallery-wireframe.jpg", title: "Wireframe Exploration", caption: "Rapid mobile-first layout prototyping before code" },
    { src: "assets/images/gallery-lounge.jpg", title: "Client Strategy Lounge", caption: "Where launch roadmaps and growth metrics are mapped" },
    { src: "assets/images/gallery-laptop-cafe.jpg", title: "Remote Review Sessions", caption: "Testing mobile flows and client previews on the go" },
    { src: "assets/images/gallery-hardware.jpg", title: "Multi-Device QA Desk", caption: "Verifying crisp responsiveness across phones and desktops" },
    { src: "assets/images/portfolio-architecture.jpg", title: "Studio Reception & Gallery", caption: "Architectural calm welcoming visiting founders" },
    { src: "assets/images/about-team.jpg", title: "Weekly Design Critique", caption: "Refining every card, shadow, and button state" },
    { src: "assets/images/service-webdev.jpg", title: "Live Preview Workflow", caption: "Code editor synced directly with browser performance checks" },
    { src: "assets/images/portfolio-restaurant.jpg", title: "Hospitality Art Direction", caption: "On-location coffee and bistro launch photography" }
  ],

  team: [
    {
      name: "David Kamau",
      role: "Founder & Lead Engineer",
      image: "assets/images/team-1.jpg",
      bio: "Full-stack architect specializing in high-speed storefronts, payment APIs, and scalable Node.js platforms."
    },
    {
      name: "Faith Wanjiku",
      role: "Head of UI & Product Design",
      image: "assets/images/team-2.jpg",
      bio: "Leads design systems, editorial typography, and accessible conversion-focused user experiences."
    },
    {
      name: "Daniel Omondi",
      role: "Principal Cloud Architect",
      image: "assets/images/team-3.jpg",
      bio: "Oversees infrastructure reliability, CI/CD pipelines, edge caching, and security audits for live clients."
    },
    {
      name: "Amina Hassan",
      role: "Creative Director & Photography",
      image: "assets/images/team-4.jpg",
      bio: "Directs brand storytelling, product photography, and visual identity across every client launch."
    }
  ],

  testimonials: [
    {
      quote: "MyWebsite Studio turned our rough concept into a blazing-fast storefront with live M-Pesa checkout in under three weeks. Online sales doubled the very first month.",
      name: "Grace Mwangi",
      role: "Founder, Kilimani & Co.",
      avatar: "assets/images/team-4.jpg"
    },
    {
      quote: "Their UI Kit saved our engineering team over 120 hours. Every component, spacing token, and mobile breakpoint worked out of the box with zero visual clutter.",
      name: "Michael Otieno",
      role: "CTO, Northline Metrics",
      avatar: "assets/images/team-1.jpg"
    },
    {
      quote: "Finally a web agency that understands both refined photography and rock-solid backend code. Our direct safari bookings jumped 112% after launch.",
      name: "Sarah Njoroge",
      role: "Managing Director, Savanna Horizons",
      avatar: "assets/images/team-2.jpg"
    }
  ],

  faqs: [
    {
      q: "Do I own the full source code after purchasing or hiring you?",
      a: "Yes. Every template license and custom build comes with clean, readable HTML, CSS, JavaScript, and Node.js backend source code—zero platform lock-in and no surprise monthly licensing fees."
    },
    {
      q: "How do I connect real live payments (Stripe, Paystack, or M-Pesa)?",
      a: "This project includes a ready-to-wire checkout modal and Node.js order endpoint (/api/orders). Simply drop your Stripe, Paystack, or M-Pesa Daraja keys into a .env file following the included README.md guide to process real transactions."
    },
    {
      q: "Can I deploy this project live without expensive servers?",
      a: "Yes! You can host the frontend for free on Netlify, Vercel, or GitHub Pages, or run the complete full-stack Node.js server (zero npm dependencies required!) on Render, Railway, Fly.io, or any VPS."
    },
    {
      q: "Can I replace the photos with my own products and branding?",
      a: "Absolutely. All 30 high-resolution images are organized neatly in assets/images/ and wired through data.js. Swap the files or update titles, prices, and descriptions in one place."
    },
    {
      q: "Do you offer promo codes or custom agency bundles?",
      a: "Use LAUNCH20 at checkout for 20% off, STUDIO10 for 10% off, or BUNDLE30 on agency bundles. Need a custom multi-site build? Use the Project Estimator or contact form for a tailored quote."
    }
  ]
};
