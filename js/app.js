/* PH Online Biz 2026 — single-page app
   Routing (hash), state (localStorage with in-memory fallback), blueprints search/filter,
   compliance roadmap, profit & fee calculator, saved plan export, PWA install + service worker. */
(function () {
  'use strict';

  /* ================= Helpers ================= */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var memory = {};
  var store = {
    get: function (k, d) {
      try {
        var v = localStorage.getItem('phbiz.' + k);
        return v === null ? d : JSON.parse(v);
      } catch (e) { return Object.prototype.hasOwnProperty.call(memory, k) ? memory[k] : d; }
    },
    set: function (k, v) {
      try { localStorage.setItem('phbiz.' + k, JSON.stringify(v)); } catch (e) { memory[k] = v; }
    },
    remove: function (k) {
      try { localStorage.removeItem('phbiz.' + k); } catch (e) { delete memory[k]; }
    }
  };

  var nf2 = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var nf0 = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  function peso(n) { if (!isFinite(n)) n = 0; if (Math.abs(n) < 0.005) n = 0; return nf2.format(n); }
  function peso0(n) { if (!isFinite(n)) n = 0; return nf0.format(Math.round(n)); }
  function pct(n) { return (isFinite(n) ? n : 0).toFixed(1) + '%'; }
  function num(v) { if (v === '' || v == null) return NaN; return Number(v); }
  function round2(n) { return Math.round(n * 100) / 100; }

  /* ================= Data ================= */
  var CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'social', label: 'Social commerce' },
    { id: 'marketplace', label: 'Marketplaces' },
    { id: 'services', label: 'Services' },
    { id: 'digital', label: 'Digital products' },
    { id: 'food', label: 'Food' }
  ];

  var BUDGET_LABEL = { low: 'Low budget', mid: 'Medium budget', high: 'Higher budget' };
  var SKILL_LABEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

  var BLUEPRINTS = [
    {
      id: 'tiktok', emoji: '🎬', title: 'TikTok Shop & Live Commerce', cat: 'social', budget: 'low', skill: 'beginner',
      startup: '₱0–₱5,000', firstSale: '1–4 weeks',
      summary: 'Sell your own products, or earn affiliate commissions, with short videos and live selling using TikTok\'s built-in checkout and courier tie-ups.',
      tags: 'tiktok shop live selling affiliate video hooks fulfillment short-form creator',
      steps: [
        'Pick one niche and 3–5 hero products. Low-priced problem-solvers tend to suit impulse-driven feeds.',
        'Register a TikTok Shop seller account with your business documents and a payout account. Requirements change, so read the current checklist in Seller Center.',
        'Build a simple live corner: phone on a tripod, ring light, plain background, product table. Test your audio before every live.',
        'Film hooks that show the problem in the first two seconds, then demo, price and call to action. Batch 10 videos in one session.',
        'Fulfil fast: pack the same day, use platform-integrated couriers, and watch your late-shipment rate.',
        'No stock yet? Join the affiliate program, pick products you actually tested, and earn a commission per sale while you learn what sells.'
      ],
      tools: ['TikTok Shop Seller Center', 'CapCut', 'Ring light + tripod', 'Poly mailers + packing table'],
      tips: ['Go live at the same time 3–4 days a week so repeat viewers know when to return.', 'Re-use your best hook on your next product and compare results.'],
      watch: ['Never claim results you cannot prove. Platform rules and consumer-protection rules both apply.', 'Fees and program rules change often. Re-check Seller Center every month.']
    },
    {
      id: 'marketplace', emoji: '🛒', title: 'Shopee & Lazada Marketplace', cat: 'marketplace', budget: 'mid', skill: 'intermediate',
      startup: '₱5,000–₱30,000', firstSale: '2–6 weeks',
      summary: 'Open a shop on the two biggest marketplaces, rank in search with the right keywords, and plan stock around the mega-sale calendar.',
      tags: 'shopee lazada lazmall mall marketplace fees seo keywords mega sale 11.11 12.12 warehouse packing',
      steps: [
        'Choose products with at least a 25% margin after fees. Test every candidate in the Profit Calculator before you buy stock.',
        'Research keywords from search suggestions on the marketplace itself. Write titles as keyword + key attribute + use or size.',
        'Shoot bright, square main photos and add a size or comparison image. Fill every attribute field. Complete listings rank better.',
        'Plan your campaign dates (double-digit sales, payday sales, 11.11 and 12.12). Reserve stock, a voucher budget and packing hands a month ahead.',
        'Set up a packing flow: labelled bins, pre-cut mailers, pack-by-courier cut-off times and a daily dispatch checklist.',
        'Review fees each quarter. Commissions, program fees and per-order charges are category-based and change.'
      ],
      tools: ['Shopee Seller Centre', 'Lazada Seller Center', 'Spreadsheet or inventory tool', 'Thermal label printer (when volume grows)'],
      tips: ['Start with one marketplace, learn the flow, then copy listings to the second.', 'Answer chats quickly. Response rate affects shop performance.'],
      watch: ['Late shipping and cancellations hurt your ranking and can trigger penalties.', 'Do not price against the lowest seller. Compete on bundles, service and reviews.']
    },
    {
      id: 'ai-agency', emoji: '🤖', title: 'AI-Powered Micro-Agency & Freelancing', cat: 'services', budget: 'low', skill: 'advanced',
      startup: '₱0–₱5,000', firstSale: '2–8 weeks',
      summary: 'Sell workflow automation, customer-support chatbots and content production to local SMEs and overseas clients, with AI doing the heavy lifting.',
      tags: 'ai agency freelancing automation n8n make zapier chatbot content sme upwork onlinejobs',
      steps: [
        'Pick one painful, repeatable workflow for one kind of business. Examples: appointment reminders for clinics, order-status replies for online sellers.',
        'Build a working demo with a no-code tool such as n8n or Make. A 2-minute screen recording sells better than a slide deck.',
        'Package it: a fixed setup fee plus an optional monthly support retainer. Price in pesos for local clients and in USD for overseas ones.',
        'Find clients in Facebook business groups, LinkedIn, referrals, and freelance boards. Offer a small paid pilot first.',
        'Deliver with a short written guide, a handover call and a clear scope. Ask for a testimonial after the first success.'
      ],
      tools: ['n8n or Make', 'An LLM API', 'Google Workspace', 'Notion', 'Wise, PayPal or GCash for payments'],
      tips: ['Niche down. "Chatbots for dental clinics" beats "AI services".', 'Record your delivery steps once and reuse them as templates.'],
      watch: ['Handling customers\' personal data means following the Data Privacy Act (RA 10173): get consent and keep a privacy notice.', 'Write the scope down. Unlimited revisions are how agencies lose money.']
    },
    {
      id: 'digital', emoji: '🎨', title: 'Digital Products & Creator Economy', cat: 'digital', budget: 'low', skill: 'intermediate',
      startup: '₱0–₱3,000', firstSale: '1–6 weeks',
      summary: 'Turn what you know into Notion templates, e-books, Canva kits and micro-courses that sell while you sleep.',
      tags: 'digital products notion templates ebook canva kits micro course raket gumroad lemon squeezy gcash maya payout',
      steps: [
        'Choose a problem you have already solved. Examples: a budget tracker for BPO shift workers, a thesis planner, a Canva kit for small sellers.',
        'Build the smallest useful version in Notion, Canva or Docs. Test it with five people before you price it.',
        'Pick a storefront: Gumroad or Lemon Squeezy for global checkout, a Facebook page with a QR Ph payment for local buyers, and Raket.ph for service-style offers such as customizing a template.',
        'Launch with a free sample on TikTok or Facebook. Show the "before and after" and link to the full product.',
        'Collect testimonials, bundle related products and raise prices as proof grows.'
      ],
      tools: ['Notion', 'Canva', 'Gumroad', 'Lemon Squeezy', 'Raket.ph'],
      tips: ['A ₱199–₱499 starter product lowers the trust barrier. Add a premium bundle later.', 'Update the product regularly and offer existing buyers a discount.'],
      watch: ['Payout routes differ per platform. Most pay to PayPal or a bank account, which you can then move to GCash or Maya. Check each platform\'s current options.', 'Use only fonts, images and templates you are licensed to resell.']
    },
    {
      id: 'cloudkitchen', emoji: '🍱', title: 'Hyperlocal Cloud Kitchen & Specialty F&B', cat: 'food', budget: 'high', skill: 'beginner',
      startup: '₱30,000+', firstSale: '2–6 weeks',
      summary: 'Cook one signature menu for your neighborhood: delivery apps for reach, Facebook and Viber communities for loyal repeat orders.',
      tags: 'cloud kitchen food grabfood foodpanda fda lto food costing facebook viber community delivery',
      steps: [
        'Pick one hero dish with two or three variants. A short menu keeps costs and prep time under control.',
        'Cost every item: food cost % = ingredient cost ÷ selling price. Many operators aim for roughly 30–35% before packaging and platform fees.',
        'Sort permits early: barangay and mayor\'s permits, a sanitary permit from your LGU health office, and ask FDA whether your product needs a License to Operate.',
        'Photograph the menu in natural light. Onboard GrabFood or foodpanda for reach, and open a neighborhood Facebook or Viber group for pre-orders paid by GCash or Maya.',
        'Run the kitchen in batches: prep list, order cut-off times, sturdy leak-proof packaging and a clean hand-off to riders.'
      ],
      tools: ['GrabFood / foodpanda merchant apps', 'Costing spreadsheet', 'Food-grade packaging', 'Facebook and Viber communities'],
      tips: ['Price delivery-app items separately from direct orders to cover app commissions.', 'Ask every direct customer to join your group. It is your cheapest repeat channel.'],
      watch: ['Food safety is non-negotiable. Keep a cleaning log and follow your LGU health rules.', 'Delivery-app commissions can be large. Check your real take-home on every platform.']
    },
    {
      id: 'dtc', emoji: '📲', title: 'Quick-Commerce & Social D2C', cat: 'social', budget: 'mid', skill: 'intermediate',
      startup: '₱5,000–₱20,000', firstSale: '1–3 weeks',
      summary: 'Run a lean direct-to-consumer shop from Messenger and Instagram, with QR Ph payments and courier booking that mostly runs itself.',
      tags: 'quick commerce social d2c messenger instagram qr ph gcash maya gotyme seabank jt flash express lalamove automation',
      steps: [
        'Set up Meta Business Suite with saved replies and an auto-reply for FAQs: price, shipping, payment and cut-off times.',
        'Accept payments through QR Ph so buyers can pay from GCash, Maya, GoTyme, SeaBank or their bank. Confirm payment before you pack.',
        'Track orders in a simple sheet: order ID, items, courier, tracking number, payment status.',
        'Book couriers such as J&T Express or Flash Express for provincial orders and Lalamove for same-day city delivery. Many offer business accounts or APIs for bulk booking.',
        'Automate the boring parts with n8n or Make: new order to sheet, tracking number to customer, review request after delivery.'
      ],
      tools: ['Meta Business Suite', 'Google Sheets', 'n8n or Make', 'QR Ph-enabled e-wallet or bank account', 'J&T, Flash Express, Lalamove'],
      tips: ['Offer pre-order batches to reduce idle stock and give yourself a predictable pack day.', 'Send a short thank-you message with care instructions. Repeat buyers are your growth engine.'],
      watch: ['Pay out only to accounts in your own verified name. Never ship on a screenshot alone.', 'Keep chat logs and receipts. They protect you in refund disputes.']
    }
  ];

  var COMPLIANCE = [
    {
      id: 'dti', n: 1, title: 'Register your business name', sub: 'DTI BNRS (sole proprietor) or SEC One Person Corporation',
      intro: 'A registered name makes you a legitimate seller on marketplaces and opens the door to permits and BIR registration.',
      tasks: [
        { id: 'dti-1', t: 'Choose your structure', h: 'Sole proprietorship through DTI is the quickest start. A One Person Corporation (OPC) through SEC gives you a separate legal entity.' },
        { id: 'dti-2', t: 'Check name availability and register through DTI BNRS', h: 'Have a valid ID, email and mobile number ready.' },
        { id: 'dti-3', t: 'Pay the fee and download your Certificate of Business Name Registration', h: 'Keep a digital copy. Marketplaces and banks will ask for it.' },
        { id: 'dti-4', t: 'OPC route only: file through SEC eSPARC and secure your Certificate of Incorporation', h: 'Skip this task if you are a sole proprietor.' }
      ],
      links: [{ t: 'DTI BNRS', u: 'https://bnrs.dti.gov.ph' }, { t: 'SEC eSPARC', u: 'https://esparc.sec.gov.ph' }]
    },
    {
      id: 'permits', n: 2, title: 'Barangay, Mayor\'s permit & BMBE', sub: 'Local permits through eBOSS, plus the BMBE income-tax exemption',
      intro: 'Your city or municipality issues your right to operate. A Barangay Micro Business Enterprise (BMBE) certificate can exempt qualified micro businesses from income tax.',
      tasks: [
        { id: 'perm-1', t: 'Get your Barangay Clearance', h: 'Bring your DTI certificate, a valid ID and proof of address.' },
        { id: 'perm-2', t: 'Apply for the Mayor\'s / Business Permit through your LGU\'s eBOSS or Business Permits Office', h: 'Many cities now accept online applications. Ask your city hall which portal they use.' },
        { id: 'perm-3', t: 'Add any special permits for your product', h: 'Examples: sanitary permit for food, FDA requirements for food, cosmetics or supplements.' },
        { id: 'perm-4', t: 'Check BMBE eligibility: total assets of ₱3M or less, excluding land', h: 'If qualified, apply for the BMBE Certificate of Authority through your Negosyo Center or LGU. It is typically valid for two years and renewable.' },
        { id: 'perm-5', t: 'Calendar your renewals', h: 'Business permits are generally renewed each January. Set a reminder for December.' }
      ],
      note: 'BMBE exempts qualified enterprises from income tax on their operations, but you still register, keep records and file the required BIR returns. Ask your Negosyo Center how BMBE interacts with your tax option.',
      links: []
    },
    {
      id: 'bir', n: 3, title: 'BIR registration under EOPT', sub: 'ORUS, invoices, 8% vs graduated rates, 1% withholding',
      intro: 'The Ease of Paying Taxes (EOPT) Act simplified registration and invoicing. Registration is online through ORUS.',
      tasks: [
        { id: 'bir-1', t: 'Register through ORUS as a self-employed individual (or as a corporation for an OPC)', h: 'You will need your DTI or SEC certificate, permit details and a valid ID.' },
        { id: 'bir-2', t: 'Choose your income tax option: 8% flat rate or graduated rates', h: 'The 8% option applies to gross sales above ₱250,000 (for non-VAT sellers up to ₱3M) and replaces the percentage tax. Use the estimator below to compare.' },
        { id: 'bir-3', t: 'Set up your invoices under EOPT', h: 'Issue a sales invoice for goods or a service invoice for services. Invoices are now the main proof of a sale, replacing the old official receipt for services. Confirm the printing or e-invoicing steps with your RDO.' },
        { id: 'bir-4', t: 'Understand the 1% creditable withholding tax (RR 16-2023)', h: 'Marketplaces withhold 1% of half of your gross remittances. It is a credit against your income tax, not an extra tax.' },
        { id: 'bir-5', t: 'Collect BIR Form 2307 from each marketplace every quarter', h: 'You need these certificates to claim the credit when you file.' },
        { id: 'bir-6', t: 'Keep books of accounts and calendar your quarterly and annual filing dates', h: 'A simple spreadsheet of sales and expenses is a good start. Ask a bookkeeper to confirm the format your RDO requires.' }
      ],
      note: 'Marketplaces may skip withholding when your gross remittances stay within the exemption threshold (₱500,000 per year at the time of writing) or when you submit proof of exemption. Check your marketplace\'s current policy.',
      links: [{ t: 'BIR ORUS', u: 'https://orus.bir.gov.ph' }]
    },
    {
      id: 'irta', n: 4, title: 'Internet Transactions Act (RA 11967)', sub: 'Consumer protection, clear pricing, refunds, Trustmark readiness',
      intro: 'The Internet Transactions Act sets duties for online merchants. Good habits here build trust and protect you in disputes.',
      tasks: [
        { id: 'irta-1', t: 'Show your registered business name, address and contact details on your shop or page', h: 'Buyers should be able to identify who they are buying from.' },
        { id: 'irta-2', t: 'Show clear, total pricing with no surprise charges', h: 'State shipping, fees and taxes up front.' },
        { id: 'irta-3', t: 'Publish your return, refund and warranty policy', h: 'Keep it short, plain and consistent with the platform\'s rules.' },
        { id: 'irta-4', t: 'Set up a complaints channel and respond on time', h: 'Log every complaint and what you did about it.' },
        { id: 'irta-5', t: 'Get ready for the E-Commerce Philippine Trustmark', h: 'Gather your DTI registration, policies and contact details. Check DTI\'s current requirements.' }
      ],
      links: []
    }
  ];
  var COMPLIANCE_TASK_COUNT = COMPLIANCE.reduce(function (a, s) { return a + s.tasks.length; }, 0);

  var DEFAULT_TASKS = [
    { id: 'lt-1', text: 'Pick one blueprint to focus on for the next 30 days', done: false },
    { id: 'lt-2', text: 'Talk to 10 possible customers and note what they would pay', done: false },
    { id: 'lt-3', text: 'Set up a GCash, Maya or bank account for collecting payments', done: false },
    { id: 'lt-4', text: 'Prepare 5–10 product listings or your first service offer', done: false },
    { id: 'lt-5', text: 'Write your return and refund policy', done: false },
    { id: 'lt-6', text: 'Run your numbers in the Profit Calculator', done: false },
    { id: 'lt-7', text: 'Post your first 5 videos or announcements', done: false }
  ];

  /* Fee model. Lazada Marketplace/LazMall percentages follow published 2026 guides; Shopee and TikTok
     commissions are category-based, so those tiers are planning estimates the user can override. */
  var TX_FEE = 2.24;
  var PLATFORMS = {
    shopee: {
      name: 'Shopee', marketplace: true, orderFee: { amount: 5, freeOrders: 50 },
      tiers: [
        { id: 'regular', label: 'Regular seller (estimate 8%)', rate: 8 },
        { id: 'mall', label: 'Preferred / Mall (estimate 10%)', rate: 10 }
      ]
    },
    lazada: {
      name: 'Lazada', marketplace: true, orderFee: null,
      tiers: [
        { id: 'mp-other', label: 'Marketplace: most categories (6.5%)', rate: 6.5 },
        { id: 'mp-elec', label: 'Marketplace: electronics & groceries (5%)', rate: 5 },
        { id: 'laz-other', label: 'LazMall: most categories (9%)', rate: 9 },
        { id: 'laz-tech', label: 'LazMall: phones, laptops, large appliances (7%)', rate: 7 }
      ]
    },
    tiktok: {
      name: 'TikTok Shop', marketplace: true, orderFee: { amount: 5, freeOrders: 0 },
      tiers: [
        { id: 'std', label: 'Standard seller (estimate 6%)', rate: 6 },
        { id: 'high', label: 'Higher-fee category or program (estimate 10%)', rate: 10 }
      ]
    },
    direct: {
      name: 'Direct website / Messenger', marketplace: false, orderFee: null,
      tiers: [{ id: 'direct', label: 'No platform commission (0%)', rate: 0 }]
    }
  };

  /* ================= State ================= */
  var state = {
    bookmarks: store.get('bookmarks', []),
    notes: store.get('notes', {}),
    comp: store.get('compliance', {}),
    tasks: store.get('tasks', null),
    calc: store.get('calc', null),
    plan: store.get('plan', {}),
    inventory: store.get('inventory', []),
    ads: store.get('ads', null),
    quiz: store.get('quiz', null),
    lang: store.get('lang', 'en')
  };
  if (!Array.isArray(state.bookmarks)) state.bookmarks = [];
  if (!state.notes || typeof state.notes !== 'object') state.notes = {};
  if (!state.comp || typeof state.comp !== 'object') state.comp = {};
  if (!state.plan || typeof state.plan !== 'object' || Array.isArray(state.plan)) state.plan = {};
  if (!Array.isArray(state.inventory)) state.inventory = [];
  if (!state.quiz || typeof state.quiz !== 'object') state.quiz = null;
  if (!Array.isArray(state.tasks)) { state.tasks = DEFAULT_TASKS.map(function (t) { return Object.assign({}, t); }); store.set('tasks', state.tasks); }

  var bp = { q: '', budget: 'all', skill: 'all', cat: 'all' };
  var openSteps = {};
  var firstLoad = true;
  var deferredPrompt = null;
  var pendingConfirm = null;
  var lastFocus = null;

  var ROUTES = ['home', 'learn', 'blueprints', 'compliance', 'calculator', 'saved'];
  var TITLES = {
    home: 'Home', learn: 'Learn the Basics', blueprints: '2026 Business Blueprints', compliance: 'Legal & Tax Roadmap',
    calculator: 'Profit & Fee Calculator', saved: 'Saved & Action Plan'
  };

  function saveBookmarks() { store.set('bookmarks', state.bookmarks); }
  function saveNotes() { store.set('notes', state.notes); }
  function saveComp() { store.set('compliance', state.comp); }
  function saveTasks() { store.set('tasks', state.tasks); setBadge(); }
  function findBp(id) { return BLUEPRINTS.filter(function (b) { return b.id === id; })[0]; }
  function isBookmarked(id) { return state.bookmarks.indexOf(id) !== -1; }

  function compDone() { return COMPLIANCE.reduce(function (a, s) { return a + s.tasks.filter(function (t) { return state.comp[t.id]; }).length; }, 0); }
  function tasksDone() { return state.tasks.filter(function (t) { return t.done; }).length; }
  function readiness() {
    var total = COMPLIANCE_TASK_COUNT + state.tasks.length + PLAN_COUNT;
    var done = compDone() + tasksDone() + planDone();
    return { done: done, total: total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  /* ================= Toasts & modal ================= */
  function toast(msg, type) {
    var region = $('#toast-region');
    while (region.children.length >= 3) region.removeChild(region.firstChild);
    var el = document.createElement('div');
    el.className = 'toast' + (type ? ' ' + type : '');
    el.textContent = msg;
    region.appendChild(el);
    setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
    }, 3200);
  }

  function modalOpen() { return !$('#modal').hidden; }
  function openModal(title, html) {
    lastFocus = document.activeElement;
    $('#modal-title').textContent = title;
    $('#modal-body').innerHTML = html;
    $('#modal').hidden = false;
    document.body.style.overflow = 'hidden';
    var m = $('#modal .modal');
    m.scrollTop = 0;
    m.focus({ preventScroll: true });
  }
  function closeModal() {
    if (!modalOpen()) return;
    $('#modal').hidden = true;
    document.body.style.overflow = '';
    pendingConfirm = null;
    if (lastFocus && document.contains(lastFocus) && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function confirmDialog(title, message, confirmLabel, onConfirm) {
    pendingConfirm = onConfirm;
    openModal(title,
      '<p>' + esc(message) + '</p>' +
      '<div class="actions"><button type="button" class="btn btn-danger-ghost" data-action="modal-confirm">' + esc(confirmLabel) + '</button>' +
      '<button type="button" class="btn" data-action="modal-cancel">Cancel</button></div>');
  }

  function trapTab(e) {
    var m = $('#modal .modal');
    var f = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', m)
      .filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
    if (!f.length) { e.preventDefault(); m.focus(); return; }
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === m)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ================= Theme ================= */
  var THEMES = ['system', 'light', 'dark'];
  var SVG_ATTR = ' viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
  var THEME_ICON = {
    system: '<svg' + SVG_ATTR + '><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    light: '<svg' + SVG_ATTR + '><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark: '<svg' + SVG_ATTR + '><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg>'
  };
  var THEME_NAME = { system: 'System', light: 'Light', dark: 'Dark' };
  var mqDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function currentTheme() { var t = store.get('theme', 'system'); return THEMES.indexOf(t) === -1 ? 'system' : t; }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var dark = t === 'dark' || (t === 'system' && mqDark && mqDark.matches);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0F172A' : '#F8FAFC');
    var next = THEMES[(THEMES.indexOf(t) + 1) % THEMES.length];
    var btn = $('#theme-btn');
    btn.setAttribute('aria-label', 'Theme: ' + THEME_NAME[t] + '. Activate to switch to ' + THEME_NAME[next] + '.');
    btn.setAttribute('title', 'Theme: ' + THEME_NAME[t]);
    $('#theme-icon').innerHTML = THEME_ICON[t];
  }
  function cycleTheme() {
    var t = currentTheme();
    var next = THEMES[(THEMES.indexOf(t) + 1) % THEMES.length];
    store.set('theme', next);
    applyTheme(next);
    toast('Theme: ' + THEME_NAME[next]);
  }

  /* ================= Network status ================= */
  function setNet(online, announce) {
    var el = $('#net-status');
    el.className = 'badge ' + (online ? 'badge-online' : 'badge-offline');
    $('#net-label').textContent = online ? 'Online' : 'Offline';
    el.setAttribute('title', online ? 'You are online' : 'You are offline. Saved data and tools still work.');
    if (announce) toast(online ? 'Back online' : 'You are offline. Everything you saved still works.', online ? 'success' : 'error');
  }

  /* ================= PWA install ================= */
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function isStandalone() {
    return (window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: window-controls-overlay)').matches)) || navigator.standalone === true;
  }
  function canInstall() { return !isStandalone() && (!!deferredPrompt || isIOS); }
  function refreshInstallUi() {
    var btn = $('#install-btn');
    var show = canInstall();
    btn.hidden = !show;
    btn.textContent = deferredPrompt ? 'Install app' : 'Add to Home Screen';
    if (currentRoute() === 'home') renderHome();
  }
  function showIosHelp() {
    openModal('Add to Home Screen',
      '<p>Install PH Online Biz 2026 on your iPhone or iPad so it opens like an app and works offline.</p>' +
      '<ol><li>Open this page in <strong>Safari</strong>.</li>' +
      '<li>Tap the <strong>Share</strong> button (the square with an arrow pointing up).</li>' +
      '<li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>' +
      '<li>Tap <strong>Add</strong>. Open the new icon from your Home Screen.</li></ol>' +
      '<div class="actions"><button type="button" class="btn" data-action="modal-cancel">Got it</button></div>');
  }
  function doInstall() {
    if (deferredPrompt) {
      var p = deferredPrompt;
      deferredPrompt = null;
      p.prompt();
      if (p.userChoice && p.userChoice.then) {
        p.userChoice.then(function (r) {
          if (r && r.outcome === 'accepted') toast('Installing. Look for the app on your device.', 'success');
          refreshInstallUi();
        });
      }
    } else if (isIOS) {
      showIosHelp();
    }
  }

  /* ================= Router ================= */
  function currentRoute() {
    var h = (location.hash || '#home').replace(/^#\/?/, '').split('?')[0];
    return ROUTES.indexOf(h) !== -1 ? h : 'home';
  }

  function route() {
    var r = currentRoute();
    $$('.view').forEach(function (v) { v.hidden = v.getAttribute('data-view') !== r; });
    $$('.nav-link').forEach(function (a) {
      if (a.getAttribute('data-route') === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = TITLES[r] + ' | PH Online Biz 2026';
    var skeletonView = (r === 'home' || r === 'blueprints');
    var wasFirst = firstLoad;
    firstLoad = false;
    if (wasFirst && skeletonView && !reduced) {
      setTimeout(function () { if (currentRoute() === r) renderRoute(r, true); }, 260);
    } else {
      renderRoute(r, wasFirst);
    }
    window.scrollTo(0, 0);
  }

  function renderRoute(r, quiet) {
    if (r === 'home') renderHome();
    else if (r === 'blueprints') renderBlueprints();
    else if (r === 'compliance') renderCompliance();
    else if (r === 'calculator') renderCalc();
    else if (r === 'saved') renderSaved();
    else if (r === 'learn') renderLearn();
    applyI18n();
    if (!quiet) {
      var h = $('.view[data-view="' + r + '"] .view-title');
      if (h) h.focus({ preventScroll: true });
    }
  }

  /* ================= Language (English / Filipino) ================= */
  var TL = {
    'Home': 'Home', 'Learn': 'Matuto', 'Ideas': 'Ideya', 'Legal': 'Legal', 'Calc': 'Kuwenta', 'Saved': 'Saved',
    'Blueprints': 'Mga Blueprint', 'Compliance': 'Pagsunod sa Batas', 'Calculator': 'Kalkulador',
    'Learn the Basics': 'Matuto ng Basics',
    'Basics, plan, glossary': 'Basics, plano, glossary', '6 ways to earn online': '6 na paraan para kumita online', 'Know your real profit': 'Alamin ang tunay na tubo',
    'New here? Start with the basics, find your best-fit idea, then follow the 30-day plan.': 'Bago ka pa lang? Magsimula sa basics, hanapin ang bagay na idea para sa iyo, at sundan ang 30-day plan.',
    '2026 Business Blueprints': 'Mga Negosyong Pwede sa 2026',
    'Six practical ways to earn online in the Philippines. Filter by budget and skill, then save your favorites.': 'Anim na praktikal na paraan para kumita online sa Pilipinas. I-filter ayon sa budget at skill, tapos i-save ang paborito mo.',
    'Legal & Tax Roadmap': 'Gabay sa Legal at Buwis',
    'Tick each task as you finish it. Your progress is saved on this device and works offline.': 'I-tick ang bawat task kapag tapos na. Naka-save ang progress mo sa device na ito at gumagana kahit offline.',
    'Profit & Fee Calculator': 'Kalkulador ng Tubo at Fees',
    'Saved & Action Plan': 'Naka-save at Action Plan',
    'Your bookmarks, notes and launch tasks live on this device. Export them anytime.': 'Nasa device mo ang mga bookmark, notes at launch tasks. I-export kahit kailan.',
    'Launch readiness': 'Kahandaan sa Paglulunsad',
    'Jump in': 'Simulan na',
    'Explore by category': 'Mag-explore ayon sa kategorya',
    'Next step for today': 'Susunod na gawin ngayon',
    'New here? Start here': 'Bago ka? Dito magsimula',
    'Find the idea that fits your budget, time and skills in one minute.': 'Hanapin ang idea na bagay sa budget, oras at skills mo sa loob ng isang minuto.',
    'Find my best fit': 'Hanapin ang bagay sa akin',
    'Install the app': 'I-install ang app',
    'Share this app': 'I-share ang app',
    'Language': 'Wika',
    'Welcome! Here\'s how to use this guide': 'Maligayang pagdating! Ganito gamitin ang gabay',
    'Got it, let\'s start': 'Sige, simulan na natin',
    'Start here': 'Magsimula', '30-day plan': '30-araw na plano', 'Glossary': 'Glossary', 'Examples': 'Mga halimbawa',
    'Stay safe': 'Mag-ingat', 'Templates': 'Templates', 'Deadlines': 'Deadlines', 'FAQ': 'FAQ',
    'Your budget': 'Budget mo', 'Time per week': 'Oras kada linggo', 'Your experience': 'Karanasan mo', 'What do you enjoy?': 'Ano ang gusto mong gawin?',
    'Best fit for you': 'Pinakabagay sa iyo', 'Other good options': 'Iba pang magandang options',
    'View blueprint': 'Tingnan ang blueprint', 'Add steps to my action plan': 'Idagdag sa action plan ko',
    'Search the glossary': 'Maghanap sa glossary', 'In Filipino': 'Sa Filipino',
    'Print checklist': 'I-print ang checklist', 'Reset checklist': 'I-reset ang checklist',
    'Inventory tracker': 'Tracker ng stock', 'Ads break-even (ROAS)': 'Ads break-even (ROAS)',
    'Know your real take-home per order before you set your price. Commission rates are planning defaults; override them with the numbers in your Seller Centre.': 'Alamin ang tunay mong kita kada order bago mo itakda ang presyo. Mga planning default lang ang commission rates; palitan ng numero mula sa Seller Centre mo.'
  };
  var lang = state.lang === 'tl' ? 'tl' : 'en';
  function tr(s) { return lang === 'tl' && TL[s] ? TL[s] : s; }
  function applyI18n() {
    document.documentElement.setAttribute('lang', lang === 'tl' ? 'fil' : 'en-PH');
    $$('[data-tr]').forEach(function (el) {
      if (!el.hasAttribute('data-en')) el.setAttribute('data-en', el.textContent);
      var en = el.getAttribute('data-en');
      el.textContent = lang === 'tl' && TL[en] ? TL[en] : en;
    });
  }
  function setLang(l) {
    lang = l === 'tl' ? 'tl' : 'en';
    state.lang = lang;
    store.set('lang', lang);
    applyI18n();
    renderRoute(currentRoute(), true);
    toast(lang === 'tl' ? 'Wika: Filipino. Ang mahahabang nilalaman ay nasa English pa rin.' : 'Language: English');
  }
  function langChips() {
    return '<div class="chips" role="group" aria-label="Language / Wika">' +
      '<button type="button" class="chip" data-action="set-lang" data-lang="en" aria-pressed="' + (lang === 'en') + '">English</button>' +
      '<button type="button" class="chip" data-action="set-lang" data-lang="tl" aria-pressed="' + (lang === 'tl') + '">Filipino</button></div>';
  }

  /* ================= Learn: data ================= */
  var LEARN_TABS = ['start', 'plan', 'glossary', 'examples', 'safety', 'templates', 'calendar', 'faq'];
  var LEARN_LABEL = { start: 'Start here', plan: '30-day plan', glossary: 'Glossary', examples: 'Examples', safety: 'Stay safe', templates: 'Templates', calendar: 'Deadlines', faq: 'FAQ' };
  var learn = { tab: 'start', gq: '' };

  var PLAN30 = [
    { id: 'w1', title: 'Week 1: Choose and test your idea', tasks: [
      { id: 'p1-1', t: 'Use "Start here" and pick ONE blueprint for the next 30 days' },
      { id: 'p1-2', t: 'List 3–5 products or one clear service offer you could start with' },
      { id: 'p1-3', t: 'Talk to 10 possible customers. Ask what they buy now and what annoys them' },
      { id: 'p1-4', t: 'Check 5 competitors: price, photos, reviews, shipping time' },
      { id: 'p1-5', t: 'Run your best product through the Profit Calculator and keep at least a 25% margin' }
    ] },
    { id: 'w2', title: 'Week 2: Register and set up payments', tasks: [
      { id: 'p2-1', t: 'Register your business name with DTI BNRS (see the Legal tab)' },
      { id: 'p2-2', t: 'Open a GCash, Maya or bank account just for the business' },
      { id: 'p2-3', t: 'Get your Barangay Clearance and start the Mayor\'s Permit application' },
      { id: 'p2-4', t: 'Create your shop or page: name, logo, bio, contact details' },
      { id: 'p2-5', t: 'Register with the BIR through ORUS if your RDO and registration timing require it' }
    ] },
    { id: 'w3', title: 'Week 3: Build and prepare', tasks: [
      { id: 'p3-1', t: 'Prepare your first 5 listings or 5 short videos, or your service demo' },
      { id: 'p3-2', t: 'Buy a small first batch of stock, or prepare your first prototype' },
      { id: 'p3-3', t: 'Set up packaging and a courier or rider account' },
      { id: 'p3-4', t: 'Publish your return policy and set up auto-replies (use the Templates tab)' },
      { id: 'p3-5', t: 'Do a test order from start to finish, including packing and booking a courier' }
    ] },
    { id: 'w4', title: 'Week 4: Launch and learn', tasks: [
      { id: 'p4-1', t: 'Soft launch to friends, family and your community groups' },
      { id: 'p4-2', t: 'Go public: post daily, or go live at the same time each week' },
      { id: 'p4-3', t: 'Ask your first buyers for honest feedback and a review' },
      { id: 'p4-4', t: 'Record sales, costs and profit in a simple sheet' },
      { id: 'p4-5', t: 'Review the month, then pick one thing to improve and one thing to stop' }
    ] }
  ];
  var PLAN_COUNT = PLAN30.reduce(function (a, w) { return a + w.tasks.length; }, 0);
  function planDone() { return PLAN30.reduce(function (a, w) { return a + w.tasks.filter(function (t) { return state.plan[t.id]; }).length; }, 0); }
  function nextPlanTask() {
    for (var i = 0; i < PLAN30.length; i++) for (var j = 0; j < PLAN30[i].tasks.length; j++) if (!state.plan[PLAN30[i].tasks[j].id]) return PLAN30[i].tasks[j];
    return null;
  }

  var GLOSSARY = [
    { t: 'BIR', en: 'Bureau of Internal Revenue, the national tax agency. You register and file taxes with it.', tl: 'Ahensya ng gobyerno para sa buwis. Dito ka magpaparehistro at magfa-file ng buwis.' },
    { t: 'BMBE', en: 'Barangay Micro Business Enterprise. A registered micro business with total assets of ₱3M or less (excluding land) can be exempt from income tax, if it holds a Certificate of Authority.', tl: 'Maliit na negosyo na may kabuuang assets na ₱3M pababa (hindi kasama ang lupa). Pwedeng exempt sa income tax kung may Certificate of Authority.' },
    { t: 'COGS', en: 'Cost of goods sold. What it costs you to make or buy the product you sell, before packaging, fees and ads.', tl: 'Puhunan sa bawat produkto na binebenta mo, bago isama ang packaging, fees at ads.' },
    { t: 'Creditable withholding tax (CWT)', en: 'Tax a marketplace holds back from your payout and sends to the BIR for you. Under RR 16-2023 it is 1% of half of your gross remittances. It is a credit against your income tax, not an extra tax.', tl: 'Buwis na kinakaltas ng marketplace sa payout mo at ipinapadala sa BIR para sa iyo. 1% ito ng kalahati ng gross remittance mo. Credit ito sa income tax mo, hindi karagdagang buwis.' },
    { t: 'DTI BNRS', en: 'Department of Trade and Industry\'s Business Name Registration System. It is where a sole proprietor registers a business name online.', tl: 'Online na sistema ng DTI para iparehistro ang pangalan ng negosyo mo bilang sole proprietor.' },
    { t: 'eBOSS', en: 'Electronic Business One-Stop Shop. A city or municipality\'s way of processing business permits online.', tl: 'Online na proseso ng lungsod o bayan para sa business permit.' },
    { t: 'EOPT Act', en: 'Ease of Paying Taxes Act (RA 11976). It simplified registration, invoicing and filing for small taxpayers.', tl: 'Batas na nagpapadali ng pagpaparehistro, pag-iisyu ng invoice at pagbabayad ng buwis para sa maliliit na negosyo.' },
    { t: 'FDA LTO', en: 'License to Operate from the Food and Drug Administration. Many food, cosmetic and health product businesses need one. Ask the FDA what applies to your product.', tl: 'Lisensya mula sa FDA. Maraming negosyo ng pagkain, kosmetiko at health products ang nangangailangan nito. Itanong sa FDA kung sakop ng produkto mo.' },
    { t: 'Gross sales', en: 'All the money customers paid before you subtract any cost or fee.', tl: 'Lahat ng perang binayad ng customers bago bawasan ng anumang gastos o fees.' },
    { t: 'Margin', en: 'Profit divided by selling price, shown as a percentage. A ₱50 profit on a ₱200 sale is a 25% margin.', tl: 'Tubo na hinati sa presyo ng benta, ipinapakita bilang porsyento. Ang ₱50 tubo sa ₱200 benta ay 25% margin.' },
    { t: 'OPC', en: 'One Person Corporation. A company with a single owner, registered with the SEC. It separates you from the business legally.', tl: 'Kumpanyang may iisang may-ari, rehistrado sa SEC. Hiwalay ang negosyo sa personal mong pagkatao sa batas.' },
    { t: 'ORUS', en: 'Online Registration and Update System. The BIR\'s website for registering and updating your taxpayer details.', tl: 'Website ng BIR para magparehistro at mag-update ng impormasyon mo bilang taxpayer.' },
    { t: 'Percentage tax', en: 'A 3% tax on gross sales for non-VAT businesses that choose graduated rates. The 8% flat option replaces it.', tl: '3% na buwis sa gross sales para sa mga hindi VAT na pumili ng graduated rates. Pinapalitan ito ng 8% flat option.' },
    { t: 'QR Ph', en: 'The national QR payment standard. One QR code can receive payment from GCash, Maya, GoTyme, SeaBank and many bank apps.', tl: 'Pambansang QR standard sa pagbabayad. Isang QR code lang para tumanggap mula sa GCash, Maya, GoTyme, SeaBank at maraming bank apps.' },
    { t: 'RA 11967', en: 'The Internet Transactions Act. It sets duties for online sellers and platforms: clear information, fair pricing, complaint handling and refunds.', tl: 'Internet Transactions Act. Nagtatakda ng tungkulin ng online sellers at platforms: malinaw na impormasyon, patas na presyo, pagtanggap ng reklamo at refund.' },
    { t: 'RA 10173', en: 'The Data Privacy Act. If you collect customers\' names, addresses or phone numbers, you must handle them carefully and tell people how you use them.', tl: 'Data Privacy Act. Kapag nangongolekta ka ng pangalan, address o numero ng customers, dapat mong ingatan ito at sabihin kung paano mo ito gagamitin.' },
    { t: 'RDO', en: 'Revenue District Office. The local BIR office that covers your business address.', tl: 'Lokal na opisina ng BIR na sakop ang address ng negosyo mo.' },
    { t: 'ROAS', en: 'Return on ad spend. Sales made from ads divided by what you spent on the ads. ₱5,000 in sales from ₱1,000 of ads is a ROAS of 5.', tl: 'Benta mula sa ads na hinati sa ginastos mo sa ads. ₱5,000 benta mula sa ₱1,000 ads ay ROAS na 5.' },
    { t: 'Sales invoice / service invoice', en: 'Under EOPT, the main proof of a sale. Use a sales invoice for goods and a service invoice for services.', tl: 'Pangunahing patunay ng benta ayon sa EOPT. Sales invoice para sa produkto, service invoice para sa serbisyo.' },
    { t: 'SKU', en: 'Stock keeping unit. A short code for each product and variant (such as size or color) so you can track stock.', tl: 'Maikling code para sa bawat produkto at variant (tulad ng size o kulay) para masubaybayan ang stock.' },
    { t: 'Trustmark', en: 'The E-Commerce Philippine Trustmark, a DTI mark for online businesses that meet its requirements.', tl: 'Marka ng DTI para sa mga online na negosyong tumutugon sa requirements nito.' },
    { t: 'VAT', en: 'Value-added tax, 12%. Generally required once your yearly gross sales go above ₱3M.', tl: '12% na buwis. Karaniwang kailangan kapag lumampas sa ₱3M ang gross sales mo kada taon.' },
    { t: '8% flat rate', en: 'An optional income tax rate for self-employed people with gross sales of ₱3M or less. It replaces both graduated income tax and percentage tax. Purely self-employed people get a ₱250,000 deduction first.', tl: 'Opsyonal na income tax rate para sa self-employed na may gross sales na ₱3M pababa. Pinapalitan nito ang graduated income tax at percentage tax. May ₱250,000 bawas muna para sa purong self-employed.' },
    { t: 'BIR Form 2307', en: 'The certificate that shows how much tax a marketplace withheld from you. Keep every one so you can claim the credit when you file.', tl: 'Sertipiko na nagpapakita kung magkano ang kinaltas ng marketplace. Itabi ang bawat isa para ma-claim mo ang credit kapag nag-file ka.' }
  ];

  var SAFETY = [
    { h: 'Never trust a payment screenshot', p: 'Fake GCash and bank screenshots are common. Check the money in your own app or account before you pack or ship.' },
    { h: 'Never share an OTP or PIN', p: 'Nobody from a platform, courier or bank needs your OTP. Anyone who asks is trying to take over your account.' },
    { h: 'Beware of overpayment tricks', p: 'A "buyer" sends too much, then asks you to refund the difference. Their original payment later bounces or is reversed. Only refund after the money is really in your account.' },
    { h: 'Keep chats and payments inside the platform', p: 'Marketplaces protect sellers only for orders paid and shipped through them. Moving to a private chat to "save fees" removes that protection.' },
    { h: 'Skip "pay to start" job offers', p: 'Real clients do not ask you to pay a fee to get hired or to buy a starter kit. Walk away from any task-and-deposit scheme with big promised returns.' },
    { h: 'Watch for fake courier texts and links', p: 'Messages about a "failed delivery" with a link may be phishing. Check the tracking number inside the courier\'s official app or website.' },
    { h: 'Protect your customers\' data', p: 'Keep names, addresses and phone numbers private, store them only where you need them, and delete old records. The Data Privacy Act applies to small sellers too.' },
    { h: 'Keep proof', p: 'Save chats, receipts, packing photos and tracking numbers. They protect you in a refund or "item not received" dispute.' },
    { h: 'Report and block', p: 'Report suspicious accounts to the platform. For serious fraud, you can also report to the PNP Anti-Cybercrime Group or the NBI Cybercrime Division.' }
  ];

  var TEMPLATES = [
    { id: 'tpl-return', h: 'Return and refund policy', body: 'RETURN & REFUND POLICY — [Your Shop Name]\n\n1. Report any problem within [3] days after you receive your order.\n2. Send an unboxing video or clear photos showing the issue, with your order number.\n3. We will offer a replacement, repair or refund if the item is damaged, wrong, or not as described.\n4. Items must be unused and in their original packaging for change-of-mind returns [if you accept these].\n5. Refunds go back to your original payment method within [7] working days after we receive and check the item.\n\nContact us: [Messenger / phone / email]\nBusiness: [DTI-registered name], [address]' },
    { id: 'tpl-autoreply', h: 'Messenger auto-reply', body: 'Hi po! Salamat sa pag-message sa [Shop Name]. 😊\n\nPresyo at stocks: tingnan po ang catalog namin dito: [link]\nPayment: GCash, Maya, bank transfer, QR Ph\nShipping: J&T / Flash Express (provincial), Lalamove (Metro Manila same-day)\nCut-off: order bago mag-[2 PM] para ma-ship the same day.\n\nPara mag-order po, paki-send ang: pangalan, kumpletong address, contact number, at item/variant na gusto n’yo.\n\nSasagot kami within [1 hour] tuwing [9 AM – 8 PM].' },
    { id: 'tpl-order', h: 'Order confirmation message', body: 'Salamat po sa order, [Name]! ✅\n\nOrder #[number]\nItems: [list]\nTotal: ₱[amount] (kasama na ang shipping)\nPayment received: [date/time]\nTarget ship date: [date]\n\nIse-send namin ang tracking number once na-book na ang courier. May tanong? Reply lang po dito.' },
    { id: 'tpl-pricelist', h: 'Price list layout', body: '[SHOP NAME] — PRICE LIST (updated [date])\n\n[Product name] — [variant]\nRetail: ₱[price]\nBundle (3 pcs): ₱[price]\nStock: [available / pre-order]\n\nShipping: from ₱[amount] (depends on location)\nPayment: GCash, Maya, QR Ph, bank transfer\nOrder cut-off: [time]\nReturns: see our return policy' },
    { id: 'tpl-privacy', h: 'Short privacy notice', body: 'PRIVACY NOTICE — [Shop Name]\n\nWe collect your name, address, phone number and order details only to process and deliver your order and to answer your questions.\nWe share them only with the courier and payment provider needed to complete your order.\nWe keep them for [1 year] for warranty and tax records, then delete them.\nYou may ask to see, correct or delete your data by contacting [email/Messenger].' },
    { id: 'tpl-quote', h: 'Service quote (freelance / agency)', body: 'QUOTE — [Your Name / Business]\nClient: [Name]  |  Date: [date]\n\nScope: [what you will deliver, in 2–3 lines]\nNot included: [things that cost extra]\nTimeline: [start date] to [delivery date]\nRevisions included: [2 rounds]\n\nPrice: ₱[amount] one-time  +  ₱[amount]/month support (optional)\nPayment terms: 50% to start, 50% on delivery. GCash, bank transfer or PayPal.\n\nTo accept, reply "Approved" or sign below.' }
  ];

  var FAQS = [
    { q: 'Do I have to register my business to sell online?', a: 'Selling regularly for profit is a business, and marketplaces increasingly ask sellers for registration details. Registering with DTI, your local government and the BIR keeps you legitimate and unlocks features like higher seller tiers. Ask your RDO or a Negosyo Center how it applies to your case.' },
    { q: 'How much money do I need to start?', a: 'It depends on the blueprint. Services and digital products can start for under ₱5,000. Marketplace and social selling usually need ₱5,000–₱30,000 for stock and packaging. A cloud kitchen needs more for equipment, permits and ingredients. Start with a small first batch and reinvest.' },
    { q: 'Should I choose the 8% flat rate or graduated rates?', a: 'Flat 8% is simpler and usually wins when your expenses are low compared with your sales. Graduated rates can win when expenses are very high. Use the estimator on the Legal tab. You normally choose when you register or in your first quarterly return, so ask the BIR before you decide.' },
    { q: 'I have a day job. Can I still use 8%?', a: 'Yes, but as a mixed-income earner you cannot subtract the ₱250,000 first; the 8% applies to your whole business gross. Tick the box on the Legal tab estimator to see that case. Ask a CPA before you choose.' },
    { q: 'What if a marketplace is withholding 1% from my payout?', a: 'That 1% is a tax credit. Collect BIR Form 2307 from the marketplace every quarter and use it when you file your income tax return. If your gross remittances stay within the exemption threshold you can submit proof of exemption to the platform.' },
    { q: 'Is it okay to use my personal GCash for the business?', a: 'It works at the start, but mixing personal and business money makes bookkeeping and tax filing harder. Open a separate account or wallet for the business as soon as you can, and follow the e-wallet\'s terms for business use.' },
    { q: 'Do I need FDA approval for homemade food?', a: 'Often yes, depending on the product and how you sell it. Ask your LGU health office and the FDA what applies to your product before you scale. A sanitary permit is usually needed at minimum.' },
    { q: 'How long until my first sale?', a: 'Many people get a first sale within 1–6 weeks if they list consistently, post often and ask friends and groups to share. Sales rarely come from a perfect launch; they come from steady small actions.' },
    { q: 'Is this app tax or legal advice?', a: 'No. It is general information for planning. Rules, rates and fees change, so confirm with the agency or platform, or ask a CPA or lawyer for your case.' }
  ];

  var EXAMPLES = [
    { id: 'ex1', h: 'Scented candle (₱300)', desc: 'Same product on each channel: cost ₱110, packaging ₱12, ads and other ₱15, 150 orders a month.',
      base: { price: '300', cogs: '110', pack: '12', other: '15', comm: '', prog: '', aff: '', orders: '150', exempt: false }, compare: true },
    { id: 'ex2', h: 'Phone case on TikTok Shop (₱199) with a 10% affiliate', desc: 'Low price, a creator promotes it, so affiliate commission is part of the cost.',
      base: { price: '199', cogs: '70', pack: '8', other: '10', platform: 'tiktok', tier: 'std', comm: '', prog: '', aff: '10', orders: '300', exempt: false } },
    { id: 'ex3', h: 'Weekend pre-order food box (₱350), sold on Messenger', desc: 'No platform fees. Payment by QR Ph. Packaging is a real cost, so count it.',
      base: { price: '350', cogs: '140', pack: '25', other: '15', platform: 'direct', tier: 'direct', comm: '', prog: '', aff: '', orders: '80', exempt: false } },
    { id: 'ex4', h: 'Canva template kit (₱299)', desc: 'Digital product: no stock cost. Only a small allowance for payment fees or promo.',
      base: { price: '299', cogs: '0', pack: '0', other: '20', platform: 'direct', tier: 'direct', comm: '', prog: '', aff: '', orders: '60', exempt: false } }
  ];

  var TAX_DATES = [
    { id: 'permit', label: 'Business permit renewal', month: 0, day: 20, note: 'Mayor\'s permits are generally renewed in the first 20 days of January. Check your city or municipality.' },
    { id: 'q-jan', label: 'Quarterly percentage tax / VAT returns (Q4)', month: 0, day: 25, note: 'BIR Form 2551Q for the 3% percentage tax or 2550Q for VAT. Not needed if you chose the 8% flat rate and are not VAT-registered.' },
    { id: 'itr', label: 'Annual income tax return', month: 3, day: 15, note: 'BIR Form 1701 or 1701A for last year, with BIR Form 2307 certificates attached when claiming credits.' },
    { id: 'q-apr', label: 'Quarterly percentage tax / VAT returns (Q1)', month: 3, day: 25, note: 'BIR Form 2551Q or 2550Q. Not needed if you chose 8% and are not VAT-registered.' },
    { id: 'q1', label: 'Quarterly income tax return (Q1)', month: 4, day: 15, note: 'BIR Form 1701Q for January to March.' },
    { id: 'q-jul', label: 'Quarterly percentage tax / VAT returns (Q2)', month: 6, day: 25, note: 'BIR Form 2551Q or 2550Q. Not needed if you chose 8% and are not VAT-registered.' },
    { id: 'q2', label: 'Quarterly income tax return (Q2)', month: 7, day: 15, note: 'BIR Form 1701Q for April to June.' },
    { id: 'q3', label: 'Quarterly income tax return (Q3)', month: 10, day: 15, note: 'BIR Form 1701Q for July to September.' },
    { id: 'q-oct', label: 'Quarterly percentage tax / VAT returns (Q3)', month: 9, day: 25, note: 'BIR Form 2551Q or 2550Q. Not needed if you chose 8% and are not VAT-registered.' }
  ];

  /* ================= Learn: rendering ================= */
  function renderLearn() {
    var root = $('#learn-root');
    if (!root) return;
    var rd = planDone();
    var html = '<div class="chips tabs" role="group" aria-label="Learning topics">' + LEARN_TABS.map(function (k) {
      return '<button type="button" class="chip" data-action="learn-tab" data-tab="' + k + '" aria-pressed="' + (learn.tab === k) + '">' + esc(tr(LEARN_LABEL[k])) + '</button>';
    }).join('') + '</div><div id="learn-body" class="learn-body" tabindex="-1">';
    if (learn.tab === 'start') html += learnStart();
    else if (learn.tab === 'plan') html += learnPlan(rd);
    else if (learn.tab === 'glossary') html += learnGlossary();
    else if (learn.tab === 'examples') html += learnExamples();
    else if (learn.tab === 'safety') html += learnSafety();
    else if (learn.tab === 'templates') html += learnTemplates();
    else if (learn.tab === 'calendar') html += learnCalendar();
    else html += learnFaq();
    html += '</div><p class="helper" style="margin-top:var(--space-6)">General information only. Not legal, tax or financial advice. Rules and rates change, so confirm with the agency or platform.</p>';
    root.innerHTML = html;
  }

  function optionList(opts, sel) {
    return opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === sel ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
  }
  function learnStart() {
    var a = state.quiz || { budget: 'low', hours: 'mid', skill: 'beginner', interest: 'any' };
    var html = '<section class="card" aria-labelledby="ls-h"><h2 id="ls-h">' + esc(tr('New here? Start here')) + '</h2><p class="muted">' + esc(tr('Find the idea that fits your budget, time and skills in one minute.')) + '</p>' +
      '<form id="start-form" onsubmit="return false"><div class="field-row">' +
      '<div class="field"><label for="q-budget">' + esc(tr('Your budget')) + '</label><select id="q-budget">' + optionList([['low', 'Up to ₱5,000'], ['mid', '₱5,000 to ₱30,000'], ['high', 'More than ₱30,000']], a.budget) + '</select></div>' +
      '<div class="field"><label for="q-hours">' + esc(tr('Time per week')) + '</label><select id="q-hours">' + optionList([['low', 'Under 10 hours'], ['mid', '10 to 25 hours'], ['high', 'More than 25 hours']], a.hours) + '</select></div>' +
      '<div class="field"><label for="q-skill">' + esc(tr('Your experience')) + '</label><select id="q-skill">' + optionList([['beginner', 'Beginner: new to selling'], ['intermediate', 'Intermediate: sold a bit'], ['advanced', 'Advanced: comfortable with tech']], a.skill) + '</select></div>' +
      '<div class="field"><label for="q-interest">' + esc(tr('What do you enjoy?')) + '</label><select id="q-interest">' + optionList([['any', 'Not sure yet'], ['video', 'Making videos and going live'], ['products', 'Selling physical products'], ['services', 'Helping businesses with tech'], ['creating', 'Creating templates, guides, designs'], ['food', 'Cooking and food']], a.interest) + '</select></div>' +
      '</div><div class="actions"><button type="button" class="btn btn-accent" data-action="quiz-run">' + esc(tr('Find my best fit')) + '</button></div></form></section>';
    if (state.quiz) html += quizResult(state.quiz);
    return html;
  }

  var BUDGET_RANK = { low: 1, mid: 2, high: 3 };
  var SKILL_RANK = { beginner: 1, intermediate: 2, advanced: 3 };
  var INTEREST_MAP = { video: ['tiktok', 'dtc'], products: ['marketplace', 'dtc', 'tiktok'], services: ['ai-agency'], creating: ['digital', 'tiktok'], food: ['cloudkitchen'] };
  function scoreBlueprints(a) {
    return BLUEPRINTS.map(function (b) {
      var score = 0, why = [];
      if (BUDGET_RANK[b.budget] <= BUDGET_RANK[a.budget]) { score += 3; why.push('Fits your budget (' + b.startup + ')'); } else { score -= 4; }
      var sd = SKILL_RANK[b.skill] - SKILL_RANK[a.skill];
      if (sd <= 0) { score += 2; why.push('Matches your experience level'); } else { score -= sd * 2; }
      var hit = a.interest !== 'any' && INTEREST_MAP[a.interest] && INTEREST_MAP[a.interest].indexOf(b.id) !== -1;
      if (hit) { score += 4; why.push('Matches what you enjoy'); }
      if (a.hours === 'low' && (b.id === 'cloudkitchen' || b.id === 'marketplace')) { score -= 2; } else if (a.hours === 'low') { why.push('Can be done in small blocks of time'); }
      if (a.hours === 'high') { score += 1; }
      return { bp: b, score: score, why: why };
    }).sort(function (x, y) { return y.score - x.score; });
  }
  function quizResult(a) {
    var ranked = scoreBlueprints(a);
    var top = ranked[0];
    var html = '<section class="card result-card" aria-labelledby="qr-h"><h2 id="qr-h">' + esc(tr('Best fit for you')) + '</h2>' +
      '<div class="bp-top"><span class="bp-emoji" aria-hidden="true">' + top.bp.emoji + '</span></div><h3>' + esc(top.bp.title) + '</h3><p class="muted">' + esc(top.bp.summary) + '</p>' +
      '<ul class="why">' + (top.why.length ? top.why : ['A flexible place to start']).map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' +
      '<div class="actions"><button type="button" class="btn" data-action="bp-open" data-id="' + top.bp.id + '">' + esc(tr('View blueprint')) + '</button>' +
      '<button type="button" class="btn btn-accent" data-action="plan-add" data-id="' + top.bp.id + '">' + esc(tr('Add steps to my action plan')) + '</button></div></section>' +
      '<section aria-labelledby="qo-h"><h2 id="qo-h" style="margin-top:var(--space-4)">' + esc(tr('Other good options')) + '</h2><div class="grid cards">' +
      ranked.slice(1, 3).map(function (r) {
        return '<article class="card bp-card" data-cat="' + r.bp.cat + '" style="margin:0"><span class="bp-emoji" aria-hidden="true">' + r.bp.emoji + '</span><h3>' + esc(r.bp.title) + '</h3><p>' + esc(r.bp.summary) + '</p>' +
          '<div class="bp-actions"><button type="button" class="btn btn-ghost" data-action="bp-open" data-id="' + r.bp.id + '">' + esc(tr('View blueprint')) + '</button></div></article>';
      }).join('') + '</div></section>';
    return html;
  }

  function learnPlan(done) {
    var p = Math.round(done / PLAN_COUNT * 100);
    var html = '<section class="card" aria-labelledby="lp-h"><h2 id="lp-h">' + esc(tr('30-day plan')) + '</h2><p class="muted">A simple path from idea to first sales. Tick tasks as you go. They count toward your launch readiness on Home.</p>' +
      '<div class="progress-row"><span>' + done + ' of ' + PLAN_COUNT + ' done</span><span>' + p + '%</span></div>' +
      '<div class="progress" role="progressbar" aria-label="30-day plan progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"><span style="width:' + p + '%"></span></div></section>';
    PLAN30.forEach(function (w) {
      html += '<section class="card" aria-labelledby="pw-' + w.id + '"><h3 id="pw-' + w.id + '">' + esc(w.title) + '</h3>' + w.tasks.map(function (t) {
        return '<label class="check" for="pk-' + t.id + '"><input type="checkbox" id="pk-' + t.id + '" data-plan="' + t.id + '"' + (state.plan[t.id] ? ' checked' : '') + '><span class="box" aria-hidden="true"></span><span class="label-text">' + esc(t.t) + '</span></label>';
      }).join('') + '</section>';
    });
    return html;
  }

  function learnGlossary() {
    var q = learn.gq.trim().toLowerCase();
    var list = GLOSSARY.filter(function (g) { return !q || (g.t + ' ' + g.en + ' ' + g.tl).toLowerCase().indexOf(q) !== -1; });
    var html = '<section class="card" aria-labelledby="lg-h"><h2 id="lg-h">' + esc(tr('Glossary')) + '</h2><div class="field"><label for="gl-search">' + esc(tr('Search the glossary')) + '</label>' +
      '<input id="gl-search" type="search" value="' + esc(learn.gq) + '" placeholder="Try: BMBE, 2307, ROAS" autocomplete="off"></div>' +
      '<p id="gl-count" class="helper" aria-live="polite">' + list.length + ' of ' + GLOSSARY.length + ' terms</p><dl class="glossary" id="gl-list">' + glossaryItems(list) + '</dl></section>';
    return html;
  }
  function glossaryItems(list) {
    if (!list.length) return '<p class="muted">No term matches. Try another word.</p>';
    return list.map(function (g) {
      return '<div class="gl-item"><dt>' + esc(g.t) + '</dt><dd>' + esc(g.en) + '<span class="gl-tl"><strong>' + esc(tr('In Filipino')) + ':</strong> ' + esc(g.tl) + '</span></dd></div>';
    }).join('');
  }

  function exampleInputs(ex, platformKey) {
    var c = Object.assign({}, CALC_DEFAULTS, ex.base);
    if (platformKey) { var p = PLATFORMS[platformKey]; c.platform = platformKey; c.tier = p.tiers[0].id; }
    return c;
  }
  function learnExamples() {
    var html = '<section class="card"><h2>' + esc(tr('Examples')) + '</h2><p class="muted">Real-looking numbers, computed with the same fee model as the Calculator. Load any example into the calculator and change it to match your own costs.</p></section>';
    EXAMPLES.forEach(function (ex) {
      html += '<section class="card" aria-labelledby="' + ex.id + '-h"><h3 id="' + ex.id + '-h">' + esc(ex.h) + '</h3><p class="muted">' + esc(ex.desc) + '</p>';
      if (ex.compare) {
        html += '<ul class="chan-list">';
        ['shopee', 'lazada', 'tiktok', 'direct'].forEach(function (k) {
          var r = computeCalc(exampleInputs(ex, k));
          if (!r) return;
          html += '<li class="chan"><strong>' + esc(k === 'direct' ? 'Direct sale' : PLATFORMS[k].name) + '</strong><dl><div><dt>Net payout</dt><dd>' + peso(r.payout) + '</dd></div><div><dt>Profit</dt><dd class="' + (r.profit >= 0 ? 'pos' : 'neg') + '">' + peso(r.profit) + '</dd></div><div><dt>Margin</dt><dd>' + pct(r.margin) + '</dd></div></dl></li>';
        });
        html += '</ul><p class="helper">Profit is before the tax credit you can claim from withheld tax.</p>' +
          '<div class="actions"><button type="button" class="btn" data-action="ex-load" data-id="' + ex.id + '" data-platform="shopee">Load Shopee version</button><button type="button" class="btn btn-ghost" data-action="ex-load" data-id="' + ex.id + '" data-platform="tiktok">Load TikTok version</button></div>';
      } else {
        var r2 = computeCalc(exampleInputs(ex));
        html += '<div class="profit-hero ' + (r2.profit >= 0 ? 'good' : 'bad') + '"><span class="label">Net profit per order</span><span class="amount">' + peso(r2.profit) + '</span><span>Margin ' + pct(r2.margin) + ' · about ' + peso0(r2.profit * r2.orders) + ' a month at ' + r2.orders + ' orders</span></div>' +
          '<div class="actions"><button type="button" class="btn" data-action="ex-load" data-id="' + ex.id + '">Load in calculator</button></div>';
      }
      html += '</section>';
    });
    return html;
  }

  function learnSafety() {
    return '<section class="card"><h2>' + esc(tr('Stay safe')) + '</h2><p class="muted">Online selling is safe when you build a few habits. Learn these before your first order.</p></section>' +
      '<div class="grid cards">' + SAFETY.map(function (s) {
        return '<article class="card" style="margin:0"><h3>' + esc(s.h) + '</h3><p class="muted" style="margin:0">' + esc(s.p) + '</p></article>';
      }).join('') + '</div>';
  }

  function learnTemplates() {
    return '<section class="card"><h2>' + esc(tr('Templates')) + '</h2><p class="muted">Copy, then fill in the [brackets]. These are starting points, not legal documents. Adjust them to your business.</p></section>' +
      TEMPLATES.map(function (t, i) {
        return '<section class="card" aria-labelledby="' + t.id + '-h"><h3 id="' + t.id + '-h">' + esc(t.h) + '</h3><pre class="tpl" tabindex="0" aria-label="' + esc(t.h) + ' text">' + esc(t.body) + '</pre>' +
          '<div class="actions no-print"><button type="button" class="btn btn-ghost" data-action="tpl-copy" data-i="' + i + '">Copy text</button></div></section>';
      }).join('');
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()); }
  function nextOccurrence(m, d) {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var dt = new Date(now.getFullYear(), m, d);
    if (dt < today) dt = new Date(now.getFullYear() + 1, m, d);
    return dt;
  }
  function upcomingDates() {
    return TAX_DATES.map(function (x) { var d = nextOccurrence(x.month, x.day); return { id: x.id, label: x.label, note: x.note, date: d }; })
      .sort(function (a, b) { return a.date - b.date; });
  }
  var DATE_FMT = new Intl.DateTimeFormat('en-PH', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
  function learnCalendar() {
    var list = upcomingDates();
    return '<section class="card"><h2>' + esc(tr('Deadlines')) + '</h2><p class="muted">Usual due dates for a small online seller. Add them to your phone calendar with a 3-day reminder. If a date lands on a weekend or holiday it may move, and your RDO or permit office can give different dates, so confirm.</p>' +
      '<div class="actions no-print"><button type="button" class="btn btn-accent" data-action="ics-all">Add all to calendar (.ics)</button></div></section>' +
      '<ul class="deadlines">' + list.map(function (x) {
        return '<li class="card deadline"><div><span class="badge badge-gold">' + esc(DATE_FMT.format(x.date)) + '</span><h3>' + esc(x.label) + '</h3><p class="muted" style="margin:0">' + esc(x.note) + '</p></div>' +
          '<button type="button" class="btn btn-ghost no-print" data-action="ics-one" data-id="' + x.id + '">Add to calendar</button></li>';
      }).join('') + '</ul>';
  }
  function buildIcs(items) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PH Online Biz 2026//EN', 'CALSCALE:GREGORIAN'];
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    items.forEach(function (x) {
      var end = new Date(x.date.getTime()); end.setDate(end.getDate() + 1);
      L.push('BEGIN:VEVENT', 'UID:' + x.id + '-' + ymd(x.date) + '@phonlinebiznes', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + ymd(x.date), 'DTEND;VALUE=DATE:' + ymd(end),
        'SUMMARY:' + x.label.replace(/[,;]/g, ' '), 'DESCRIPTION:' + x.note.replace(/[,;]/g, ' ') + ' Confirm the exact due date with the BIR or your LGU.',
        'BEGIN:VALARM', 'TRIGGER:-P3D', 'ACTION:DISPLAY', 'DESCRIPTION:Due in 3 days', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  }

  function learnFaq() {
    return '<section class="card"><h2>' + esc(tr('FAQ')) + '</h2><p class="muted">Quick answers to the questions new sellers ask most.</p></section>' +
      FAQS.map(function (f) {
        return '<details class="card faq"><summary>' + esc(f.q) + '</summary><p class="muted">' + esc(f.a) + '</p></details>';
      }).join('');
  }

  /* ================= Ads break-even (ROAS) ================= */
  var ADS_DEFAULTS = { aov: '499', margin: '35', spend: '1000', orders: '4' };
  function loadAdsInputs() {
    var a = Object.assign({}, ADS_DEFAULTS, state.ads || {});
    $('#a-aov').value = a.aov; $('#a-margin').value = a.margin; $('#a-spend').value = a.spend; $('#a-orders').value = a.orders;
  }
  function renderAds() {
    var ids = [['a-aov', 'ea-aov', 0], ['a-margin', 'ea-margin', 100], ['a-spend', 'ea-spend', 0], ['a-orders', 'ea-orders', 0]];
    var ok = true;
    ids.forEach(function (x) {
      var el = $('#' + x[0]), er = $('#' + x[1]), raw = el.value.trim(), msg = '';
      if (raw !== '') { var v = Number(raw); if (!isFinite(v) || v < 0) msg = 'Enter a number, 0 or higher.'; else if (x[2] === 100 && v > 100) msg = 'Enter a percentage from 0 to 100.'; }
      if (msg) { el.setAttribute('aria-invalid', 'true'); er.textContent = msg; er.hidden = false; ok = false; } else { el.removeAttribute('aria-invalid'); er.hidden = true; }
    });
    var a = { aov: $('#a-aov').value, margin: $('#a-margin').value, spend: $('#a-spend').value, orders: $('#a-orders').value };
    state.ads = a; store.set('ads', a);
    var out = $('#ads-out');
    if (!ok) { out.innerHTML = '<p class="muted">Fix the highlighted fields.</p>'; return; }
    var aov = num(a.aov), mg = num(a.margin), sp = num(a.spend), od = num(a.orders);
    if (!isFinite(aov) || !isFinite(mg) || mg <= 0) { out.innerHTML = '<p class="muted">Enter your average order value and a margin above 0% to see your break-even ROAS.</p>'; return; }
    var be = 100 / mg;
    var html = '<div class="result-grid"><div class="result-box"><h3>Break-even ROAS</h3><p class="big">' + be.toFixed(2) + '×</p><p class="helper">You need ₱' + be.toFixed(2) + ' in sales for every ₱1 of ads just to break even.</p></div>';
    if (isFinite(sp) && sp > 0 && isFinite(od)) {
      var sales = od * aov, roas = sales / sp, cpa = od > 0 ? sp / od : Infinity, profit = sales * mg / 100 - sp;
      var good = profit >= 0;
      html += '<div class="result-box ' + (good ? 'best' : '') + '"><h3>Your ROAS</h3><p class="big">' + roas.toFixed(2) + '×</p><p class="helper">' + (good ? 'Above break-even. Your ads are paying for themselves.' : 'Below break-even. You lose money on these ads.') + '</p></div>' +
        '<div class="result-box"><h3>Cost per order</h3><p class="big">' + (isFinite(cpa) ? peso(cpa) : '—') + '</p><p class="helper">Ad spend divided by orders from ads. Your profit per order before ads is ' + peso(aov * mg / 100) + '.</p></div>' +
        '<div class="result-box ' + (good ? 'best' : '') + '"><h3>Profit after ads</h3><p class="big">' + peso(profit) + '</p><p class="helper">On ' + peso0(sales) + ' in sales from ads.</p></div>';
    }
    out.innerHTML = html + '</div>';
  }

  /* ================= Inventory tracker ================= */
  function saveInventory() { store.set('inventory', state.inventory); }
  function inventoryHtml() {
    var inv = state.inventory;
    var value = inv.reduce(function (a, i) { return a + i.qty * i.cost; }, 0);
    var low = inv.filter(function (i) { return i.qty <= i.reorder; }).length;
    var html = '<section class="saved-section card" aria-labelledby="sv-inv"><h2 id="sv-inv">' + esc(tr('Inventory tracker')) + '</h2>' +
      '<p class="muted">Track what you have on hand. Items turn amber when they reach the reorder level.</p>' +
      '<form id="inv-form" class="inv-form no-print" onsubmit="return false"><div class="field"><label for="inv-name">Item name</label><input id="inv-name" type="text" maxlength="60" placeholder="e.g. Vanilla candle 8oz" autocomplete="off"></div>' +
      '<div class="field-row"><div class="field"><label for="inv-qty">In stock</label><input id="inv-qty" type="number" inputmode="numeric" min="0" step="1" value="10"></div>' +
      '<div class="field"><label for="inv-cost">Cost each (₱)</label><input id="inv-cost" type="number" inputmode="decimal" min="0" step="0.01" value="0"></div></div>' +
      '<div class="field"><label for="inv-reorder">Reorder when stock reaches</label><input id="inv-reorder" type="number" inputmode="numeric" min="0" step="1" value="3"></div>' +
      '<p id="inv-err" class="field-error" role="alert" hidden></p>' +
      '<button type="submit" class="btn" data-action="inv-add">Add item</button></form>';
    if (!inv.length) html += '<p class="muted" style="margin-top:var(--space-3)">No items yet. Add your first product above.</p>';
    else {
      html += '<p class="caption" style="margin-top:var(--space-3)"><strong>' + inv.length + ' items</strong> · stock value ' + peso0(value) + (low ? ' · <span class="badge badge-gold">' + low + ' low</span>' : '') + '</p><ul class="inv-list">' +
        inv.map(function (i) {
          var lowItem = i.qty <= i.reorder;
          return '<li class="inv-row' + (lowItem ? ' low' : '') + '"><div class="inv-info"><strong>' + esc(i.name) + '</strong><span class="caption muted">' + peso(i.cost) + ' each · reorder at ' + i.reorder + (lowItem ? ' · LOW STOCK' : '') + '</span></div>' +
            '<div class="stepper" role="group" aria-label="Stock for ' + esc(i.name) + '"><button type="button" class="icon-btn" data-action="inv-dec" data-id="' + esc(i.id) + '" aria-label="Decrease stock of ' + esc(i.name) + '">−</button><output class="qty" aria-live="polite">' + i.qty + '</output>' +
            '<button type="button" class="icon-btn" data-action="inv-inc" data-id="' + esc(i.id) + '" aria-label="Increase stock of ' + esc(i.name) + '">+</button>' +
            '<button type="button" class="icon-btn no-print" data-action="inv-del" data-id="' + esc(i.id) + '" aria-label="Delete ' + esc(i.name) + '">✕</button></div></li>';
        }).join('') + '</ul>';
    }
    return html + '</section>';
  }
  function addInventory() {
    var name = $('#inv-name').value.trim(), qty = Number($('#inv-qty').value), cost = Number($('#inv-cost').value || 0), re = Number($('#inv-reorder').value || 0);
    var err = $('#inv-err'), msg = '';
    if (!name) msg = 'Give the item a name.';
    else if (!isFinite(qty) || qty < 0 || Math.floor(qty) !== qty) msg = 'Stock must be a whole number, 0 or higher.';
    else if (!isFinite(cost) || cost < 0) msg = 'Cost must be ₱0 or higher.';
    else if (!isFinite(re) || re < 0) msg = 'Reorder level must be 0 or higher.';
    if (msg) { err.textContent = msg; err.hidden = false; $('#inv-name').focus(); return; }
    state.inventory.push({ id: 'i' + Date.now().toString(36) + Math.floor(Math.random() * 1000), name: name, qty: qty, cost: cost, reorder: re });
    saveInventory(); renderSaved(); toast('Item added', 'success');
    var n = $('#inv-name'); if (n) n.focus();
  }
  function adjustInventory(id, delta) {
    state.inventory.forEach(function (i) { if (i.id === id) i.qty = Math.max(0, i.qty + delta); });
    saveInventory(); renderSaved();
    var b = $('[data-action="' + (delta > 0 ? 'inv-inc' : 'inv-dec') + '"][data-id="' + id + '"]'); if (b) b.focus();
  }

  /* ================= Backup import ================= */
  function importBackup(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var d = JSON.parse(String(reader.result));
        if (!d || d.app !== 'PH Online Biz 2026') throw new Error('Not a PH Online Biz backup');
        if (Array.isArray(d.bookmarks)) {
          state.bookmarks = []; state.notes = {};
          d.bookmarks.forEach(function (b) { if (b && findBp(b.id)) { state.bookmarks.push(b.id); if (b.notes) state.notes[b.id] = String(b.notes).slice(0, 2000); } });
        }
        if (Array.isArray(d.compliance)) {
          state.comp = {};
          d.compliance.forEach(function (s) { (s.tasks || []).forEach(function (t) {
            COMPLIANCE.forEach(function (cs) { cs.tasks.forEach(function (ct) { if (ct.t === t.task && t.done) state.comp[ct.id] = true; }); });
          }); });
        }
        if (Array.isArray(d.tasks)) state.tasks = d.tasks.filter(function (t) { return t && typeof t.id === 'string' && typeof t.text === 'string'; }).map(function (t) { return { id: t.id, text: t.text.slice(0, 300), done: !!t.done }; });
        if (d.plan && typeof d.plan === 'object') state.plan = d.plan;
        if (Array.isArray(d.inventory)) state.inventory = d.inventory.filter(function (i) { return i && typeof i.name === 'string'; }).map(function (i) { return { id: String(i.id || 'i' + Math.random()), name: i.name.slice(0, 60), qty: Math.max(0, Number(i.qty) || 0), cost: Math.max(0, Number(i.cost) || 0), reorder: Math.max(0, Number(i.reorder) || 0) }; });
        if (d.calculator && typeof d.calculator === 'object') { state.calc = d.calculator; store.set('calc', d.calculator); }
        if (d.ads && typeof d.ads === 'object') { state.ads = d.ads; store.set('ads', d.ads); }
        saveBookmarks(); saveNotes(); saveComp(); saveTasks(); store.set('plan', state.plan); saveInventory();
        loadCalcInputs(); loadAdsInputs(); updateSavedCount(); renderSaved();
        toast('Backup restored', 'success');
      } catch (err) { toast('That file is not a valid backup', 'error'); }
    };
    reader.onerror = function () { toast('Could not read that file', 'error'); };
    reader.readAsText(file);
  }

  /* ================= Share, copy, calendar helpers ================= */
  function shareApp() {
    var data = { title: 'PH Online Biz 2026', text: 'Free offline guide to starting an online business in the Philippines in 2026.', url: 'https://esp046-cyber.github.io/phonlinebiznes/' };
    if (navigator.share) { navigator.share(data).catch(function () { /* cancelled */ }); return; }
    copyText(data.url, 'Link copied. Paste it anywhere to share.');
  }
  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      try { ta.setSelectionRange(0, text.length); document.execCommand('copy'); toast(okMsg || 'Copied', 'success'); } catch (e) { toast('Copy did not work. Press and hold the text to copy.', 'error'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(okMsg || 'Copied', 'success'); }, fallback);
    else fallback();
  }

  function setBadge() {
    var open = state.tasks.filter(function (t) { return !t.done; }).length;
    try {
      if (navigator.setAppBadge) { if (open > 0) navigator.setAppBadge(open).catch(function () {}); else if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {}); }
    } catch (e) { /* unsupported */ }
  }

  /* ================= Learn: events ================= */
  function learnClick(t, a, id) {
    switch (a) {
      case 'set-lang': setLang(t.getAttribute('data-lang')); break;
      case 'share': shareApp(); break;
      case 'learn-tab':
        learn.tab = t.getAttribute('data-tab'); renderLearn();
        var again = $('[data-action="learn-tab"][data-tab="' + learn.tab + '"]'); if (again) again.focus({ preventScroll: true });
        break;
      case 'goto-learn': learn.tab = t.getAttribute('data-tab') || 'start'; if (currentRoute() === 'learn') renderLearn(); else location.hash = '#learn'; break;
      case 'quiz-run':
        state.quiz = { budget: $('#q-budget').value, hours: $('#q-hours').value, skill: $('#q-skill').value, interest: $('#q-interest').value };
        store.set('quiz', state.quiz); renderLearn();
        var rs = $('#qr-h'); if (rs) { rs.setAttribute('tabindex', '-1'); rs.focus(); }
        break;
      case 'ex-load':
        var ex = EXAMPLES.filter(function (x) { return x.id === id; })[0];
        if (ex) {
          state.calc = exampleInputs(ex, t.getAttribute('data-platform'));
          store.set('calc', state.calc);
          loadCalcInputs();
          location.hash = '#calculator';
          toast('Example loaded. Change any number to match your costs.', 'success');
        }
        break;
      case 'tpl-copy': copyText(TEMPLATES[Number(t.getAttribute('data-i'))].body, 'Template copied'); break;
      case 'ics-one':
        var one = upcomingDates().filter(function (x) { return x.id === id; });
        download('ph-biz-deadline.ics', 'text/calendar', buildIcs(one)); toast('Calendar file downloaded', 'success'); break;
      case 'ics-all': download('ph-biz-deadlines.ics', 'text/calendar', buildIcs(upcomingDates())); toast('Calendar file downloaded', 'success'); break;
      case 'inv-add': addInventory(); break;
      case 'inv-inc': adjustInventory(id, 1); break;
      case 'inv-dec': adjustInventory(id, -1); break;
      case 'inv-del':
        state.inventory = state.inventory.filter(function (i) { return i.id !== id; });
        saveInventory(); renderSaved(); toast('Item deleted'); break;
      case 'import-json': var f = $('#import-file'); if (f) f.click(); break;
    }
  }
  function learnChange(t) {
    if (t.matches && t.matches('[data-plan]')) {
      var id = t.getAttribute('data-plan');
      if (t.checked) state.plan[id] = true; else delete state.plan[id];
      store.set('plan', state.plan);
      renderLearn();
      var ag = $('[data-plan="' + id + '"]'); if (ag) ag.focus();
      return true;
    }
    if (t.id === 'import-file') { importBackup(t.files && t.files[0]); t.value = ''; return true; }
    if (t.id === 't-mixed') { renderTax(); return true; }
    return false;
  }
  function learnInput(t) {
    if (t.id === 'gl-search') {
      learn.gq = t.value;
      var q = learn.gq.trim().toLowerCase();
      var list = GLOSSARY.filter(function (g) { return !q || (g.t + ' ' + g.en + ' ' + g.tl).toLowerCase().indexOf(q) !== -1; });
      $('#gl-list').innerHTML = glossaryItems(list);
      $('#gl-count').textContent = list.length + ' of ' + GLOSSARY.length + ' terms';
      return true;
    }
    if (t.id && t.id.indexOf('a-') === 0 && t.closest('#ads-form')) { renderAds(); return true; }
    return false;
  }

  /* ================= Home ================= */
  function renderHome() {
    var root = $('#home-root');
    if (!root) return;
    var rd = readiness();
    var onboarded = store.get('onboarded', false);
    var html = '';

    if (!onboarded) {
      html += '<aside class="onboard" aria-labelledby="ob-h"><h2 id="ob-h">' + esc(tr('Welcome! Here\'s how to use this guide')) + '</h2>' +
        '<ol><li>Open <strong>Learn</strong> and answer 4 quick questions to find your best-fit idea.</li>' +
        '<li>Work through the <strong>Legal</strong> roadmap so you sell legally and keep more of your income.</li>' +
        '<li>Test your prices in the <strong>Calculator</strong> before you spend a single peso on stock.</li></ol>' +
        '<div class="onboard-actions"><button type="button" class="btn btn-accent" data-action="dismiss-onboard">' + esc(tr('Got it, let\'s start')) + '</button>' +
        '<a class="btn btn-ghost" href="#learn">Open Learn</a></div></aside>';
    }

    html += '<section class="hero" aria-labelledby="hero-h"><div><h2 id="hero-h">' + esc(tr('Launch readiness')) + '</h2>' +
      '<p>' + (rd.pct === 0 ? 'Every Filipino founder starts at zero. Tick your first task today.' : rd.pct < 100 ? 'Magaling! Keep going. Small steps add up.' : 'Fully ready. Time to sell!') + '</p>' +
      '<div class="progress-row"><span>' + rd.done + ' of ' + rd.total + ' tasks done</span><span>' + rd.pct + '%</span></div>' +
      '<div class="progress" role="progressbar" aria-label="Overall launch readiness" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + rd.pct + '"><span style="width:' + rd.pct + '%"></span></div></div>' +
      '<img src="./images/hero-illustration.svg" alt="" width="360" height="270" decoding="async"></section>';

    var nx = nextPlanTask();
    if (nx) {
      html += '<section class="card today-card" aria-labelledby="today-h"><h2 id="today-h">' + esc(tr('Next step for today')) + '</h2><p style="margin:0;font-weight:600">' + esc(nx.t) + '</p>' +
        '<div class="actions"><a class="btn" href="#learn" data-action="goto-learn" data-tab="plan">Open 30-day plan</a></div></section>';
    }
    if (!state.quiz) {
      html += '<section class="card" aria-labelledby="qs-h"><h2 id="qs-h">' + esc(tr('New here? Start here')) + '</h2><p class="muted">' + esc(tr('Find the idea that fits your budget, time and skills in one minute.')) + '</p>' +
        '<a class="btn btn-accent" href="#learn" data-action="goto-learn" data-tab="start">' + esc(tr('Find my best fit')) + '</a></section>';
    }

    if (canInstall()) {
      html += '<section class="card" aria-labelledby="inst-h"><h2 id="inst-h">' + esc(tr('Install the app')) + '</h2>' +
        '<p class="muted">Add PH Online Biz 2026 to your device. It opens full-screen and works without internet.' +
        (isIOS ? ' <strong>On iPhone, installing also keeps your saved data from being cleared by Safari after a week of not using it.</strong> Export a backup from the Saved tab as well.' : '') + '</p>' +
        '<button type="button" class="btn btn-accent" data-action="install">' + (deferredPrompt ? 'Install app' : 'Add to Home Screen') + '</button></section>';
    }

    html += '<h2>' + esc(tr('Jump in')) + '</h2><div class="grid quick">' +
      quick('#learn', '🎓', tr('Learn'), tr('Basics, plan, glossary')) +
      quick('#blueprints', '💡', tr('Blueprints'), tr('6 ways to earn online')) +
      quick('#compliance', '✅', tr('Compliance'), compDone() + ' of ' + COMPLIANCE_TASK_COUNT + ' steps done') +
      quick('#calculator', '🧮', tr('Calculator'), tr('Know your real profit')) +
      quick('#saved', '🔖', tr('Saved'), state.bookmarks.length + ' saved · ' + tasksDone() + '/' + state.tasks.length + ' tasks') +
      '</div>';

    html += '<h2 style="margin-top:var(--space-6)">' + esc(tr('Explore by category')) + '</h2><div class="chips" role="group" aria-label="Browse blueprints by category">' +
      CATEGORIES.filter(function (c) { return c.id !== 'all'; }).map(function (c) {
        return '<button type="button" class="chip" data-action="home-cat" data-cat="' + c.id + '">' + esc(c.label) + '</button>';
      }).join('') + '</div>';

    html += '<section class="card settings-card" style="margin-top:var(--space-6)" aria-labelledby="set-h"><h2 id="set-h">Language / Wika</h2>' + langChips() +
      '<p class="helper">Menus, the glossary and key headings are available in Filipino. Longer guides stay in English for now.</p>' +
      '<div class="actions"><button type="button" class="btn btn-ghost" data-action="share">' + esc(tr('Share this app')) + '</button></div></section>';

    html += '<p class="helper" style="margin-top:var(--space-6)">General information only. This is not legal, tax or financial advice. Rules, rates and fees change, so confirm with the agency or platform before you act.</p>';
    root.innerHTML = html;
  }
  function quick(href, ico, title, sub) {
    return '<a class="quick-card" href="' + href + '"><span class="quick-ico" aria-hidden="true">' + ico + '</span><strong>' + esc(title) + '</strong><span>' + esc(sub) + '</span></a>';
  }

  /* ================= Blueprints ================= */
  function buildCatChips() {
    $('#bp-cats').innerHTML = CATEGORIES.map(function (c) {
      return '<button type="button" class="chip" data-action="bp-cat" data-cat="' + c.id + '" aria-pressed="' + (bp.cat === c.id) + '">' + esc(c.label) + '</button>';
    }).join('');
  }
  function filteredBlueprints() {
    var q = bp.q.trim().toLowerCase();
    return BLUEPRINTS.filter(function (b) {
      if (bp.cat !== 'all' && b.cat !== bp.cat) return false;
      if (bp.budget !== 'all' && b.budget !== bp.budget) return false;
      if (bp.skill !== 'all' && b.skill !== bp.skill) return false;
      if (q) {
        var hay = (b.title + ' ' + b.summary + ' ' + b.tags + ' ' + b.tools.join(' ')).toLowerCase();
        return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
      }
      return true;
    });
  }
  var BM_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11a1 1 0 0 1 1 1V21l-6.5-4-6.5 4V4.5a1 1 0 0 1 1-1Z"/></svg>';
  function bookmarkBtn(b) {
    var on = isBookmarked(b.id);
    return '<button type="button" class="icon-btn bookmark-btn" data-action="bp-bookmark" data-id="' + b.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove bookmark: ' : 'Bookmark: ') + esc(b.title) + '">' + BM_SVG + '</button>';
  }
  function renderBlueprints() {
    buildCatChips();
    $('#bp-search').value = bp.q;
    $('#bp-budget').value = bp.budget;
    $('#bp-skill').value = bp.skill;
    var list = filteredBlueprints();
    $('#bp-count').textContent = list.length === 0 ? 'No blueprints match your filters.' : 'Showing ' + list.length + ' of ' + BLUEPRINTS.length + ' blueprints';
    var el = $('#bp-list');
    if (!list.length) {
      el.innerHTML = '<div class="empty"><img src="./images/empty-state.svg" alt="" width="220" height="165" loading="lazy">' +
        '<h2>Walang nahanap</h2><p>Nothing matches those filters yet. Try a wider budget or a different keyword.</p>' +
        '<button type="button" class="btn" data-action="bp-reset">Reset filters</button></div>';
      return;
    }
    el.innerHTML = list.map(function (b) {
      return '<article class="card bp-card" data-cat="' + b.cat + '" aria-labelledby="bp-' + b.id + '-t">' +
        '<div class="bp-top"><span class="bp-emoji" aria-hidden="true">' + b.emoji + '</span>' + bookmarkBtn(b) + '</div>' +
        '<h2 id="bp-' + b.id + '-t">' + esc(b.title) + '</h2>' +
        '<div class="badges"><span class="badge badge-gold">' + esc(BUDGET_LABEL[b.budget]) + '</span><span class="badge badge-blue">' + esc(SKILL_LABEL[b.skill]) + '</span></div>' +
        '<p>' + esc(b.summary) + '</p>' +
        '<p class="caption" style="display:block">Startup: ' + esc(b.startup) + ' · First sale: ' + esc(b.firstSale) + '</p>' +
        '<div class="bp-actions"><button type="button" class="btn" data-action="bp-open" data-id="' + b.id + '">View blueprint</button></div></article>';
    }).join('');
  }
  function openBlueprint(id) {
    var b = findBp(id);
    if (!b) return;
    var html = '<div class="badges"><span class="badge badge-gold">' + esc(BUDGET_LABEL[b.budget]) + '</span><span class="badge badge-blue">' + esc(SKILL_LABEL[b.skill]) + '</span>' +
      '<span class="badge badge-neutral">Startup ' + esc(b.startup) + '</span><span class="badge badge-neutral">First sale ' + esc(b.firstSale) + '</span></div>' +
      '<p style="margin-top:var(--space-3)">' + esc(b.summary) + '</p>' +
      '<h3>Your first steps</h3><ol>' + b.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<h3>Tools you\'ll use</h3><ul>' + b.tools.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<h3>Pro tips</h3><ul>' + b.tips.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<h3>Watch out for</h3><ul>' + b.watch.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<div class="actions">' + bookmarkBtn(b) + '<button type="button" class="btn btn-accent" data-action="plan-add" data-id="' + b.id + '">Add steps to my action plan</button>' +
      '<a class="btn btn-ghost" href="#calculator" data-action="modal-cancel">Open calculator</a></div>';
    openModal(b.title, html);
  }
  function addBlueprintToPlan(id) {
    var b = findBp(id);
    if (!b) return;
    var added = 0;
    b.steps.forEach(function (s, i) {
      var tid = 'bp-' + b.id + '-' + i;
      if (!state.tasks.some(function (t) { return t.id === tid; })) {
        state.tasks.push({ id: tid, text: b.title + ': ' + s, done: false });
        added++;
      }
    });
    if (!isBookmarked(id)) { state.bookmarks.push(id); saveBookmarks(); }
    saveTasks();
    updateSavedCount();
    syncBookmarkButtons(id);
    toast(added ? added + ' steps added to your action plan' : 'Those steps are already in your plan', added ? 'success' : '');
  }
  function toggleBookmark(id) {
    var b = findBp(id);
    if (!b) return;
    var i = state.bookmarks.indexOf(id);
    if (i === -1) { state.bookmarks.push(id); toast('Saved: ' + b.title, 'success'); }
    else { state.bookmarks.splice(i, 1); toast('Removed from saved'); }
    saveBookmarks();
    updateSavedCount();
    syncBookmarkButtons(id);
    if (currentRoute() === 'saved') renderSaved();
  }
  function syncBookmarkButtons(id) {
    var b = findBp(id);
    var on = isBookmarked(id);
    $$('[data-action="bp-bookmark"][data-id="' + id + '"]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', (on ? 'Remove bookmark: ' : 'Bookmark: ') + b.title);
    });
  }
  function updateSavedCount() {
    var c = state.bookmarks.length;
    var el = $('#saved-count');
    el.textContent = c;
    el.hidden = c === 0;
    el.setAttribute('aria-label', c + ' saved');
  }

  /* ================= Compliance ================= */
  function stepDone(s) { return s.tasks.every(function (t) { return state.comp[t.id]; }); }
  function renderCompliance() {
    var done = compDone();
    var p = Math.round((done / COMPLIANCE_TASK_COUNT) * 100);
    $('#comp-progress').innerHTML =
      '<div class="progress-row"><span>' + done + ' of ' + COMPLIANCE_TASK_COUNT + ' compliance tasks done</span><span>' + p + '%</span></div>' +
      '<div class="progress" role="progressbar" aria-label="Compliance progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"><span style="width:' + p + '%"></span></div>';

    if (!Object.keys(openSteps).length) {
      var firstOpen = COMPLIANCE.filter(function (s) { return !stepDone(s); })[0] || COMPLIANCE[0];
      openSteps[firstOpen.id] = true;
    }

    $('#comp-steps').innerHTML = COMPLIANCE.map(function (s) {
      var d = s.tasks.filter(function (t) { return state.comp[t.id]; }).length;
      var open = !!openSteps[s.id];
      return '<article class="card step-card' + (stepDone(s) ? ' done' : '') + '" data-step="' + s.id + '">' +
        '<h2 style="margin:0"><button type="button" class="step-head" data-action="step-toggle" data-id="' + s.id + '" aria-expanded="' + open + '" aria-controls="sb-' + s.id + '">' +
        '<span class="step-num" aria-hidden="true">' + (stepDone(s) ? '✓' : s.n) + '</span>' +
        '<span class="step-title"><span style="display:block;font-size:var(--fs-h3);font-weight:700;overflow-wrap:anywhere">Step ' + s.n + ': ' + esc(s.title) + '</span><span class="caption muted" style="display:block;font-weight:400;overflow-wrap:anywhere">' + esc(s.sub) + ' · ' + d + '/' + s.tasks.length + '</span></span>' +
        '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></h2>' +
        '<div class="step-body" id="sb-' + s.id + '"' + (open ? '' : ' hidden') + '>' +
        '<p>' + esc(s.intro) + '</p>' +
        s.tasks.map(function (t) {
          var id = 'ck-' + t.id;
          return '<label class="check" for="' + id + '"><input type="checkbox" id="' + id + '" data-comp="' + t.id + '"' + (state.comp[t.id] ? ' checked' : '') + '><span class="box" aria-hidden="true"></span>' +
            '<span class="label-text">' + esc(t.t) + '<span class="help">' + esc(t.h) + '</span></span></label>';
        }).join('') +
        (s.note ? '<div class="note-box warn"><p>' + esc(s.note) + '</p></div>' : '') +
        (s.id === 'bir' ? '<div class="note-box"><p>The 8% option is simple and drops the percentage tax. Graduated rates can win when your expenses are high. The estimator below compares both.</p></div>' : '') +
        (s.links.length ? '<div class="links no-print">' + s.links.map(function (l) { return '<a class="btn btn-ghost btn-sm" href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer">' + esc(l.t) + ' ↗</a>'; }).join('') + '</div>' : '') +
        '</div></article>';
    }).join('');
    renderTax();
  }
  function gradTax(ti) {
    if (ti <= 250000) return 0;
    if (ti <= 400000) return (ti - 250000) * 0.15;
    if (ti <= 800000) return 22500 + (ti - 400000) * 0.20;
    if (ti <= 2000000) return 102500 + (ti - 800000) * 0.25;
    if (ti <= 8000000) return 402500 + (ti - 2000000) * 0.30;
    return 2202500 + (ti - 8000000) * 0.35;
  }
  function renderTax() {
    var gEl = $('#t-gross'), eEl = $('#t-exp'), err = $('#t-err'), out = $('#t-out');
    var g = num(gEl.value), e = num(eEl.value);
    var msg = '';
    gEl.removeAttribute('aria-invalid'); eEl.removeAttribute('aria-invalid');
    if (!isFinite(g) || g < 0) { msg = 'Enter your yearly gross sales as a number, ₱0 or higher.'; gEl.setAttribute('aria-invalid', 'true'); }
    else if (!isFinite(e) || e < 0 || e > 100) { msg = 'Expenses must be a percentage from 0 to 100.'; eEl.setAttribute('aria-invalid', 'true'); }
    if (msg) { err.textContent = msg; err.hidden = false; out.innerHTML = ''; return; }
    err.hidden = true;
    var mixedEl = $('#t-mixed');
    var mixed = !!(mixedEl && mixedEl.checked);
    var flat = g > 3000000 ? null : Math.max(0, g - (mixed ? 0 : 250000)) * 0.08;
    var ti = Math.max(0, g * (1 - e / 100));
    var grad = gradTax(ti) + (g <= 3000000 ? g * 0.03 : 0);
    var best = mixed ? '' : (flat === null ? 'grad' : (flat <= grad ? 'flat' : 'grad'));
    out.innerHTML =
      '<div class="result-box' + (best === 'flat' ? ' best' : '') + '"><h3>8% flat rate' + (best === 'flat' ? ' · lower' : '') + '</h3>' +
      (flat === null ? '<p class="big">Not available</p><p class="helper">Above ₱3M in gross sales the 8% option does not apply, and VAT registration is generally required.</p>' :
        '<p class="big">' + peso0(flat) + '</p><p class="helper">per year · about ' + peso0(flat / 12) + ' per month. ' + (mixed ? '8% of all your business gross (no ₱250,000 deduction).' : '8% of gross above ₱250,000.') + '</p>') + '</div>' +
      '<div class="result-box' + (best === 'grad' ? ' best' : '') + '"><h3>Graduated + 3% percentage tax' + (best === 'grad' ? ' · lower' : '') + '</h3>' +
      '<p class="big">' + peso0(grad) + '</p><p class="helper">per year · about ' + peso0(grad / 12) + ' per month. Based on ' + peso0(ti) + ' taxable income' + (g <= 3000000 ? ' plus 3% of gross.' : '. VAT likely applies above ₱3M.') + (mixed ? ' Your salary is also taxed under graduated rates, so ask a CPA for the real figure.' : '') + '</p></div>';
  }

  /* ================= Calculator ================= */
  var CALC_DEFAULTS = { price: '499', cogs: '220', pack: '15', other: '20', platform: 'shopee', tier: 'regular', comm: '', prog: '', aff: '', orders: '150', exempt: false };
  var CALC_IDS = { price: 'c-price', cogs: 'c-cogs', pack: 'c-pack', other: 'c-other', platform: 'c-platform', tier: 'c-tier', comm: 'c-comm', prog: 'c-prog', aff: 'c-aff', orders: 'c-orders' };

  function fillTiers(platform, selected) {
    var p = PLATFORMS[platform] || PLATFORMS.shopee;
    var sel = $('#c-tier');
    sel.innerHTML = p.tiers.map(function (t) { return '<option value="' + t.id + '">' + esc(t.label) + '</option>'; }).join('');
    var has = p.tiers.some(function (t) { return t.id === selected; });
    sel.value = has ? selected : p.tiers[0].id;
  }
  function loadCalcInputs() {
    var c = Object.assign({}, CALC_DEFAULTS, state.calc || {});
    $('#c-platform').value = c.platform;
    fillTiers(c.platform, c.tier);
    Object.keys(CALC_IDS).forEach(function (k) {
      if (k === 'platform' || k === 'tier') return;
      $('#' + CALC_IDS[k]).value = c[k];
    });
    $('#c-exempt').checked = !!c.exempt;
  }
  function readCalcInputs() {
    var c = {};
    Object.keys(CALC_IDS).forEach(function (k) { c[k] = $('#' + CALC_IDS[k]).value; });
    c.exempt = $('#c-exempt').checked;
    return c;
  }
  function validateField(id, errId, opts) {
    var el = $('#' + id), er = $('#' + errId);
    var raw = el.value.trim();
    var msg = '';
    if (raw !== '') {
      var v = Number(raw);
      if (!isFinite(v)) msg = 'Enter a number.';
      else if (v < 0) msg = 'Enter ₱0 or higher.';
      else if (opts.max != null && v > opts.max) msg = 'Enter a value from 0 to ' + opts.max + '.';
      else if (opts.int && Math.floor(v) !== v) msg = 'Enter a whole number.';
    }
    if (msg) { el.setAttribute('aria-invalid', 'true'); er.textContent = msg; er.hidden = false; }
    else { el.removeAttribute('aria-invalid'); er.hidden = true; er.textContent = ''; }
    return !msg;
  }
  function validateAll() {
    var ok = true;
    ok = validateField('c-price', 'e-price', {}) && ok;
    ok = validateField('c-cogs', 'e-cogs', {}) && ok;
    ok = validateField('c-pack', 'e-pack', {}) && ok;
    ok = validateField('c-other', 'e-other', {}) && ok;
    ok = validateField('c-comm', 'e-comm', { max: 100 }) && ok;
    ok = validateField('c-prog', 'e-prog', { max: 100 }) && ok;
    ok = validateField('c-aff', 'e-aff', { max: 100 }) && ok;
    ok = validateField('c-orders', 'e-orders', { int: true }) && ok;
    return ok;
  }
  function computeCalc(c) {
    var p = PLATFORMS[c.platform] || PLATFORMS.shopee;
    var tier = p.tiers.filter(function (t) { return t.id === c.tier; })[0] || p.tiers[0];
    var price = num(c.price), cogs = num(c.cogs);
    if (!isFinite(price) || price <= 0 || !isFinite(cogs)) return null;
    var pack = isFinite(num(c.pack)) ? num(c.pack) : 0;
    var other = isFinite(num(c.other)) ? num(c.other) : 0;
    var rate = isFinite(num(c.comm)) ? num(c.comm) : tier.rate;
    var prog = isFinite(num(c.prog)) ? num(c.prog) : 0;
    var aff = isFinite(num(c.aff)) ? num(c.aff) : 0;
    var orders = isFinite(num(c.orders)) ? num(c.orders) : 0;

    var commission = price * rate / 100;
    var program = price * prog / 100;
    var transaction = price * TX_FEE / 100;
    var affiliate = price * aff / 100;
    var orderFee = 0;
    if (p.orderFee) {
      var amt = p.orderFee.amount, free = p.orderFee.freeOrders;
      if (orders > 0 && free > 0) orderFee = orders <= free ? 0 : amt * (orders - free) / orders;
      else orderFee = amt;
    }
    var cwtRate = (p.marketplace && !c.exempt) ? 0.5 : 0;
    var cwt = price * cwtRate / 100;
    var payout = price - commission - program - transaction - affiliate - orderFee - cwt;
    var profit = payout - cogs - pack - other;
    var pctCosts = (rate + prog + TX_FEE + aff + cwtRate) / 100;
    var fixedCosts = cogs + pack + other + orderFee;
    var breakeven = pctCosts < 1 ? fixedCosts / (1 - pctCosts) : Infinity;
    return {
      platform: p, tier: tier, price: price, rate: rate, prog: prog, aff: aff, commission: commission, program: program,
      transaction: transaction, affiliate: affiliate, orderFee: orderFee, cwt: cwt, payout: payout, cogs: cogs, pack: pack, other: other,
      profit: profit, margin: profit / price * 100, breakeven: breakeven, orders: orders
    };
  }
  function row(label, val, cls) { return '<tr' + (cls === 'total' ? ' class="total"' : '') + '><th scope="row">' + label + '</th><td' + (cls && cls !== 'total' ? ' class="' + cls + '"' : '') + '>' + val + '</td></tr>'; }
  function renderCalc() {
    var out = $('#calc-out');
    var ok = validateAll();
    var c = readCalcInputs();
    state.calc = c;
    store.set('calc', c);
    if (!ok) { out.innerHTML = '<p class="muted">Fix the highlighted fields to see your numbers.</p>'; return; }
    var r = computeCalc(c);
    if (!r) { out.innerHTML = '<div class="profit-hero neutral"><span class="label">Net profit per order</span><span class="amount">—</span></div><p class="muted">Enter your selling price and product cost to see your numbers.</p>'; return; }
    var cls = r.profit > 0 ? 'good' : r.profit < 0 ? 'bad' : 'neutral';
    var html = '<div class="profit-hero ' + cls + '"><span class="label">Net profit per order</span><span class="amount">' + peso(r.profit) + '</span>' +
      '<span>' + (r.profit > 0 ? 'Margin ' + pct(r.margin) : r.profit < 0 ? 'You lose money on every order at this price.' : 'You break even at this price.') +
      (isFinite(r.breakeven) ? ' Break-even price: ' + peso(r.breakeven) + '.' : '') + '</span></div>';
    html += '<table class="breakdown"><caption class="muted caption" style="text-align:left;padding-bottom:var(--space-2)">' + esc(r.platform.name) + ' · ' + esc(r.tier.label) + '</caption><tbody>' +
      row('Selling price', peso(r.price)) +
      row('Platform commission (' + r.rate + '%)', '− ' + peso(r.commission), 'neg') +
      (r.prog > 0 ? row('Campaign &amp; program fees (' + r.prog + '%)', '− ' + peso(r.program), 'neg') : '') +
      row('Transaction fee (' + TX_FEE + '%)', '− ' + peso(r.transaction), 'neg') +
      (r.platform.orderFee ? row('Order processing fee', '− ' + peso(r.orderFee), 'neg') : '') +
      (r.aff > 0 ? row('Affiliate commission (' + r.aff + '%)', '− ' + peso(r.affiliate), 'neg') : '') +
      (r.platform.marketplace ? row('1% BIR withholding on half of remittance', '− ' + peso(r.cwt), 'neg') : '') +
      row('Net payout', peso(r.payout), 'total') +
      row('Product cost', '− ' + peso(r.cogs), 'neg') +
      row('Packaging', '− ' + peso(r.pack), 'neg') +
      row('Ads &amp; other', '− ' + peso(r.other), 'neg') +
      row('Net profit per order', peso(r.profit), 'total') +
      row('Profit margin', pct(r.margin), r.profit >= 0 ? 'pos' : 'neg') +
      '</tbody></table>';
    var w = Math.max(0, Math.min(100, r.margin));
    html += '<div class="margin-bar"><div class="progress" role="img" aria-label="Profit margin ' + pct(r.margin) + '"><span style="width:' + w + '%"></span></div></div>';
    if (r.platform.marketplace && r.cwt > 0) html += '<p class="helper" style="margin-top:var(--space-3)">The ' + peso(r.cwt) + ' withheld is a tax credit. Claim it with BIR Form 2307, so your profit after the credit is about ' + peso(r.profit + r.cwt) + ' per order.</p>';
    if (r.orders > 0) html += '<p style="margin-top:var(--space-3)"><strong>At ' + r.orders + ' orders a month:</strong> about ' + peso0(r.profit * r.orders) + ' profit and ' + peso0(r.price * r.orders) + ' in sales.</p>';
    out.innerHTML = html;
  }

  /* ================= Saved / action plan ================= */
  function renderSaved() {
    var root = $('#saved-root');
    var rd = readiness();
    var html = '';
    html += '<section class="saved-section" aria-labelledby="sv-b"><h2 id="sv-b">Bookmarked blueprints</h2>';
    if (!state.bookmarks.length) {
      html += '<div class="empty"><img src="./images/empty-state.svg" alt="" width="220" height="165" loading="lazy"><h2>Nothing saved yet</h2><p>Bookmark a blueprint to keep it here with your own notes.</p><a class="btn" href="#blueprints">Browse blueprints</a></div>';
    } else {
      html += '<div class="grid cards">' + state.bookmarks.map(function (id) {
        var b = findBp(id);
        if (!b) return '';
        return '<article class="card bp-card" style="margin:0" aria-labelledby="sv-' + b.id + '-t"><div class="bp-top"><span class="bp-emoji" aria-hidden="true">' + b.emoji + '</span>' + bookmarkBtn(b) + '</div>' +
          '<h3 id="sv-' + b.id + '-t" style="margin:0">' + esc(b.title) + '</h3>' +
          '<div class="field note-field" style="margin:0"><label for="note-' + b.id + '">My notes</label><textarea id="note-' + b.id + '" data-note="' + b.id + '" placeholder="Supplier ideas, target customers, next step…" maxlength="2000">' + esc(state.notes[b.id] || '') + '</textarea></div>' +
          '<div class="bp-actions"><button type="button" class="btn btn-ghost" data-action="bp-open" data-id="' + b.id + '">View blueprint</button></div></article>';
      }).join('') + '</div>';
    }
    html += '</section>';

    html += '<section class="saved-section card" aria-labelledby="sv-t"><h2 id="sv-t">Launch action plan</h2>' +
      '<div class="progress-row"><span>' + tasksDone() + ' of ' + state.tasks.length + ' tasks done</span><span>' + rd.pct + '% overall readiness</span></div>' +
      '<div class="progress" role="progressbar" aria-label="Overall readiness" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + rd.pct + '" style="margin-bottom:var(--space-4)"><span style="width:' + rd.pct + '%"></span></div>' +
      '<form class="task-add no-print" id="task-form" onsubmit="return false"><label for="task-input" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Add a launch task</label>' +
      '<input id="task-input" type="text" placeholder="Add your own task…" maxlength="160" autocomplete="off"><button type="submit" class="btn" data-action="task-add">Add</button></form>' +
      '<ul class="task-list">' + (state.tasks.length ? state.tasks.map(function (t) {
        return '<li class="task-row"><label class="check" for="tk-' + esc(t.id) + '"><input type="checkbox" id="tk-' + esc(t.id) + '" data-task="' + esc(t.id) + '"' + (t.done ? ' checked' : '') + '><span class="box" aria-hidden="true"></span><span class="label-text">' + esc(t.text) + '</span></label>' +
          '<button type="button" class="icon-btn no-print" data-action="task-del" data-id="' + esc(t.id) + '" aria-label="Delete task: ' + esc(t.text) + '">✕</button></li>';
      }).join('') : '<li class="muted">No tasks yet. Add one above.</li>') + '</ul></section>';

    html += inventoryHtml();
    html += '<section class="saved-section card no-print" aria-labelledby="sv-e"><h2 id="sv-e">Export &amp; backup</h2>' +
      '<p class="muted">Download your plan, bookmarks, notes and checklist. Everything stays on your device unless you share the file.</p>' +
      '<div class="actions"><button type="button" class="btn" data-action="export-md">Export Markdown</button><button type="button" class="btn btn-ghost" data-action="export-json">Export JSON</button><button type="button" class="btn btn-ghost" data-action="import-json">Import backup</button><input type="file" id="import-file" accept="application/json,.json" hidden>' +
      '<button type="button" class="btn btn-ghost" data-action="print">Print plan</button><button type="button" class="btn btn-danger-ghost" data-action="clear-all">Clear all my data</button></div></section>';
    root.innerHTML = html;
  }

  function download(name, mime, text) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
  }
  function exportJson() {
    var data = {
      app: 'PH Online Biz 2026', version: 1, exportedAt: new Date().toISOString(),
      readiness: readiness(), bookmarks: state.bookmarks.map(function (id) { var b = findBp(id); return { id: id, title: b ? b.title : id, notes: state.notes[id] || '' }; }),
      compliance: COMPLIANCE.map(function (s) { return { step: s.title, tasks: s.tasks.map(function (t) { return { task: t.t, done: !!state.comp[t.id] }; }) }; }),
      tasks: state.tasks, calculator: state.calc, plan: state.plan, inventory: state.inventory, ads: state.ads
    };
    download('ph-online-biz-plan.json', 'application/json', JSON.stringify(data, null, 2));
    toast('JSON exported', 'success');
  }
  function exportMd() {
    var rd = readiness();
    var L = ['# My PH Online Biz 2026 Plan', '', '_Exported ' + new Date().toISOString().slice(0, 10) + '_', '', '**Launch readiness:** ' + rd.pct + '% (' + rd.done + ' of ' + rd.total + ' tasks)', '', '## Saved blueprints', ''];
    if (!state.bookmarks.length) L.push('_None yet._', '');
    state.bookmarks.forEach(function (id) {
      var b = findBp(id); if (!b) return;
      L.push('### ' + b.title, '', '- Budget: ' + BUDGET_LABEL[b.budget] + ' (' + b.startup + ')', '- Skill: ' + SKILL_LABEL[b.skill], '- Notes: ' + (state.notes[id] ? state.notes[id].replace(/\r?\n/g, ' ') : '_none_'), '');
    });
    L.push('## Compliance checklist', '');
    COMPLIANCE.forEach(function (s) {
      L.push('### Step ' + s.n + ': ' + s.title, '');
      s.tasks.forEach(function (t) { L.push('- [' + (state.comp[t.id] ? 'x' : ' ') + '] ' + t.t); });
      L.push('');
    });
    L.push('## Action plan', '');
    state.tasks.forEach(function (t) { L.push('- [' + (t.done ? 'x' : ' ') + '] ' + t.text); });
    L.push('', '---', '_General information only. Not legal, tax or financial advice._', '');
    download('ph-online-biz-plan.md', 'text/markdown', L.join('\n'));
    toast('Markdown exported', 'success');
  }
  function clearAll() {
    ['bookmarks', 'notes', 'compliance', 'tasks', 'calc', 'onboarded', 'plan', 'inventory', 'ads', 'quiz'].forEach(function (k) { store.remove(k); });
    state.bookmarks = []; state.notes = {}; state.comp = {}; state.calc = null; state.plan = {}; state.inventory = []; state.ads = null; state.quiz = null;
    state.tasks = DEFAULT_TASKS.map(function (t) { return Object.assign({}, t); });
    saveTasks();
    openSteps = {};
    loadCalcInputs();
    loadAdsInputs();
    renderAds();
    updateSavedCount();
    setBadge();
    renderRoute(currentRoute(), true);
    toast('All saved data cleared', 'success');
  }

  /* ================= Events ================= */
  function onClick(e) {
    var t = e.target.closest('[data-action]');
    if (!t) return;
    var a = t.getAttribute('data-action');
    var id = t.getAttribute('data-id');
    switch (a) {
      case 'dismiss-onboard': store.set('onboarded', true); renderHome(); toast('Welcome aboard!', 'success'); break;
      case 'home-cat': bp.cat = t.getAttribute('data-cat'); bp.q = ''; bp.budget = 'all'; bp.skill = 'all'; location.hash = '#blueprints'; break;
      case 'bp-cat': bp.cat = t.getAttribute('data-cat'); renderBlueprints(); var again = $('[data-action="bp-cat"][data-cat="' + bp.cat + '"]'); if (again) again.focus(); break;
      case 'bp-reset': bp = { q: '', budget: 'all', skill: 'all', cat: 'all' }; renderBlueprints(); toast('Filters reset'); break;
      case 'bp-open': openBlueprint(id); break;
      case 'bp-bookmark': toggleBookmark(id); break;
      case 'plan-add': addBlueprintToPlan(id); break;
      case 'step-toggle':
        openSteps[id] = !openSteps[id];
        t.setAttribute('aria-expanded', String(!!openSteps[id]));
        var body = $('#sb-' + id); if (body) body.hidden = !openSteps[id];
        break;
      case 'print': window.print(); break;
      case 'reset-compliance':
        confirmDialog('Reset checklist?', 'This unticks every compliance task on this device.', 'Reset checklist', function () { state.comp = {}; saveComp(); renderCompliance(); toast('Checklist reset'); });
        break;
      case 'task-add': addTaskFromInput(); break;
      case 'task-del':
        state.tasks = state.tasks.filter(function (x) { return x.id !== id; });
        saveTasks(); renderSaved(); toast('Task deleted');
        var inp = $('#task-input'); if (inp) inp.focus();
        break;
      case 'export-json': exportJson(); break;
      case 'export-md': exportMd(); break;
      case 'clear-all': confirmDialog('Clear all data?', 'This removes your bookmarks, notes, checklist progress, tasks and calculator inputs from this device. Export first if you want a copy.', 'Clear everything', clearAll); break;
      case 'install': doInstall(); break;
      case 'modal-confirm': var fn = pendingConfirm; pendingConfirm = null; closeModal(); if (fn) fn(); break;
      case 'modal-cancel': closeModal(); break;
      default: learnClick(t, a, id);
    }
  }
  function addTaskFromInput() {
    var inp = $('#task-input');
    var v = inp.value.trim();
    if (!v) { toast('Type a task first', 'error'); inp.focus(); return; }
    state.tasks.push({ id: 'u-' + Date.now().toString(36), text: v, done: false });
    saveTasks(); renderSaved(); toast('Task added', 'success');
    var n = $('#task-input'); if (n) n.focus();
  }
  function onChange(e) {
    var t = e.target;
    if (learnChange(t)) return;
    if (t.matches('[data-comp]')) {
      var id = t.getAttribute('data-comp');
      if (t.checked) state.comp[id] = true; else delete state.comp[id];
      saveComp();
      var step = COMPLIANCE.filter(function (s) { return s.tasks.some(function (x) { return x.id === id; }); })[0];
      renderCompliance();
      var again = $('[data-comp="' + id + '"]'); if (again) again.focus();
      if (step && stepDone(step) && t.checked) toast('Step ' + step.n + ' complete. Galing!', 'success');
    } else if (t.matches('[data-task]')) {
      var tid = t.getAttribute('data-task');
      state.tasks.forEach(function (x) { if (x.id === tid) x.done = t.checked; });
      saveTasks(); renderSaved();
      var ag = $('[data-task="' + tid + '"]'); if (ag) ag.focus();
    } else if (t.id === 'bp-budget') { bp.budget = t.value; renderBlueprints(); }
    else if (t.id === 'bp-skill') { bp.skill = t.value; renderBlueprints(); }
    else if (t.id === 'c-platform') { fillTiers(t.value); renderCalc(); }
    else if (t.closest('#calc-form')) { renderCalc(); }
  }
  function onInput(e) {
    var t = e.target;
    if (learnInput(t)) return;
    if (t.id === 'bp-search') { bp.q = t.value; renderBlueprints(); }
    else if (t.matches('[data-note]')) { state.notes[t.getAttribute('data-note')] = t.value; saveNotes(); }
    else if (t.id === 't-gross' || t.id === 't-exp') renderTax();
    else if (t.closest('#calc-form') && t.id !== 'c-platform' && t.id !== 'c-tier') renderCalc();
  }
  function onSubmit(e) {
    if (e.target.id === 'task-form') { e.preventDefault(); addTaskFromInput(); }
  }
  function onKey(e) {
    if (!modalOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
    else if (e.key === 'Tab') trapTab(e);
  }

  /* ================= Service worker ================= */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: '/phonlinebiznes/' }).catch(function () {
        return navigator.serviceWorker.register('./sw.js');
      }).catch(function () { /* offline support unavailable in this context */ });
    });
  }

  /* ================= Init ================= */
  function init() {
    applyTheme(currentTheme());
    if (mqDark) {
      var onMq = function () { if (currentTheme() === 'system') applyTheme('system'); };
      if (mqDark.addEventListener) mqDark.addEventListener('change', onMq); else if (mqDark.addListener) mqDark.addListener(onMq);
    }
    setNet(navigator.onLine !== false, false);
    window.addEventListener('online', function () { setNet(true, true); });
    window.addEventListener('offline', function () { setNet(false, true); });

    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredPrompt = e; refreshInstallUi(); });
    window.addEventListener('appinstalled', function () { deferredPrompt = null; refreshInstallUi(); toast('App installed. Salamat!', 'success'); });

    $('#theme-btn').addEventListener('click', cycleTheme);
    $('#install-btn').addEventListener('click', doInstall);
    $('#modal-close').addEventListener('click', closeModal);
    $('#modal').addEventListener('click', function (e) { if (e.target === this) closeModal(); });
    $('#calc-reset').addEventListener('click', function () {
      state.calc = Object.assign({}, CALC_DEFAULTS, { price: '', cogs: '', pack: '', other: '', orders: '' });
      loadCalcInputs(); renderCalc(); toast('Calculator cleared');
    });
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('input', onInput);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', function () {
      if (modalOpen()) closeModal();
      if (document.startViewTransition && !reduced) { try { document.startViewTransition(route); } catch (err) { route(); } } else route();
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) route(); });

    loadCalcInputs();
    loadAdsInputs();
    renderAds();
    applyI18n();
    setBadge();
    updateSavedCount();
    if (!location.hash) { try { history.replaceState(null, '', '#home'); } catch (err) { /* ignore */ } }
    refreshInstallUiSilent();
    route();
    registerSW();
  }
  function refreshInstallUiSilent() {
    var btn = $('#install-btn');
    btn.hidden = !canInstall();
    btn.textContent = deferredPrompt ? 'Install app' : 'Add to Home Screen';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
