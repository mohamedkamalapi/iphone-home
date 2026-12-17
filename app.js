/* ============================================================
   أحمد رجب موبايل — نظام المحل (نقطة بيع + صيانة + حسابات)
   core: store, auth, shell, router, dashboard
   ============================================================ */
(function () {
  "use strict";

  var DB_KEY = "ragab_pos_v1";
  var SESSION_KEY = "ragab_pos_session";
  var VERSION = "1.0";

  var APP = (window.APP = {
    db: null, user: null, branch: "all", route: "dashboard",
    cart: [], ui: {}, VERSION: VERSION
  });

  /* ---------------- helpers ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function uid(p) { return p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function nowISO() { return new Date().toISOString(); }
  function num(v) { var n = parseFloat(String(v == null ? "" : v).replace(/[^\d.\-]/g, "")); return isFinite(n) ? n : 0; }
  function money(v) {
    var n = Math.round((num(v) + Number.EPSILON) * 100) / 100;
    var s = n.toLocaleString("en-US", { maximumFractionDigits: 2 });
    return APP.lang === "en" ? "EGP " + s : s + " ج.م";
  }
  function money0(v) {
    var n = Math.round(num(v));
    var s = n.toLocaleString("en-US");
    return APP.lang === "en" ? "EGP " + s : s + " ج.م";
  }
  function L(ar, en) { return APP.lang === "en" ? (en == null ? ar : en) : ar; }
  function pad(n, w) { var s = String(n); while (s.length < w) s = "0" + s; return s; }
  function dayKey(iso) { var d = new Date(iso); return d.getFullYear() + "-" + pad(d.getMonth() + 1, 2) + "-" + pad(d.getDate(), 2); }
  function fmtDate(iso) {
    var d = new Date(iso);
    if (APP.lang === "en") return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    return d.toLocaleDateString("ar-EG-u-nu-latn", { day: "2-digit", month: "short", year: "numeric" });
  }
  function fmtTime(iso) {
    var d = new Date(iso);
    if (APP.lang === "en") return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    return d.toLocaleTimeString("ar-EG-u-nu-latn", { hour: "2-digit", minute: "2-digit" });
  }
  function fmtDT(iso) { return fmtDate(iso) + " · " + fmtTime(iso); }
  function startOfDay(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function daysAgo(n) { var x = startOfDay(new Date()); x.setDate(x.getDate() - n); return x; }
  function isToday(iso) { return dayKey(iso) === dayKey(nowISO()); }

  /* ---------------- store ---------------- */
  var LISTS = ["branches", "users", "categories", "products", "pieces", "sales", "maint", "entries", "receipts", "suppliers"];
  function ensureShape(db) {
    if (!db || typeof db !== "object") return db;
    LISTS.forEach(function (k) { if (!Array.isArray(db[k])) db[k] = []; });
    if (!db.settings || typeof db.settings !== "object") db.settings = {};
    if (!db.seq || typeof db.seq !== "object") db.seq = {};
    ["sale", "maint", "piece"].forEach(function (k) { if (typeof db.seq[k] !== "number") db.seq[k] = 0; });
    var s = db.settings;
    if (typeof s.storeName !== "string" || !s.storeName) s.storeName = "ايفون هوم";
    if (typeof s.tagline !== "string") s.tagline = "موبايلات وإكسسوارات وصيانة";
    if (typeof s.phone !== "string") s.phone = "";
    if (typeof s.address !== "string") s.address = "";
    if (typeof s.footer !== "string") s.footer = "شكراً لتعاملكم معنا · الاستبدال خلال ٣ أيام بشرط العلبة";
    if (typeof s.wallets !== "string") s.wallets = "فودافون كاش، إنستاباي، محفظة بنكية";
    if (typeof s.labelCols !== "number") s.labelCols = 3;
    if (typeof s.showPriceOnLabel !== "boolean") s.showPriceOnLabel = true;
    if (typeof s.showNameOnReceipt !== "boolean") s.showNameOnReceipt = true;
    return db;
  }
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(DB_KEY); } catch (e) { raw = null; }
    if (raw) { try { APP.db = JSON.parse(raw); } catch (e) { APP.db = null; } }
    if (APP.db) ensureShape(APP.db); else APP.db = ensureShape({});
  }
  function save() {
    try { localStorage.setItem(DB_KEY, JSON.stringify(APP.db)); } catch (e) { toast("تعذر الحفظ على الجهاز", "r"); }
  }
  function nextNo(kind, prefix) {
    APP.db.seq[kind] = (APP.db.seq[kind] || 0) + 1;
    return APP.db.seq[kind];
  }
  function nextPieceCode() {
    APP.db.seq.piece = (APP.db.seq.piece || 0) + 1;
    return String(200000000 + APP.db.seq.piece);
  }

  /* ---------------- lookups ---------------- */
  function catById(id) { return APP.db.categories.find(function (c) { return c.id === id; }); }
  function catName(id) { var c = catById(id); return c ? c.name : "بدون فئة"; }
  function prodById(id) { return APP.db.products.find(function (p) { return p.id === id; }); }
  function branchById(id) { return APP.db.branches.find(function (b) { return b.id === id; }); }
  function branchName(id) { var b = branchById(id); return b ? b.name : "—"; }
  function inStock(productId, branchId) {
    return APP.db.pieces.filter(function (pc) {
      if (pc.productId !== productId || pc.status !== "in") return false;
      if (branchId && branchId !== "all" && pc.branchId !== branchId) return false;
      return true;
    });
  }
  function stockOf(productId) {
    var b = APP.branch === "all" ? null : APP.branch;
    return inStock(productId, b).length;
  }
  function freePiece(productId, branchId) {
    var list = inStock(productId, branchId || (APP.branch === "all" ? null : APP.branch));
    list.sort(function (a, b) { return a.createdAt < b.createdAt ? -1 : 1; });
    return list[0] || null;
  }
  function branchScope(list, key) {
    if (APP.branch === "all") return list;
    return list.filter(function (r) { return r[key || "branchId"] === APP.branch; });
  }

  /* ---------------- icons ---------------- */
  var ICONS = {
    truck: '<path d="M3 6h11v10H3zM14 10h3.5l3.5 3.5V16h-7z"/><circle cx="7" cy="18.5" r="1.6"/><circle cx="17.5" cy="18.5" r="1.6"/>',
    dash: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 8h6V4h-6z"/>',
    pos: '<path d="M6 3h12l1 5H5zM5 8h14v13H5zM9 12h6"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8"/>',
    wrench: '<path d="M14.7 6.3a4.5 4.5 0 006.1 6.1l-9 9a2.1 2.1 0 01-3-3l9-9z"/><path d="M7 17l-3 3"/>',
    wallet: '<path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M3 7l2.5-3h11L19 7"/><circle cx="17" cy="13" r="1.2"/>',
    chart: '<path d="M4 20V9M10 20V4M16 20v-7M22 20H2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    scan: '<path d="M4 7V5a1 1 0 011-1h2M17 4h2a1 1 0 011 1v2M20 17v2a1 1 0 01-1 1h-2M7 20H5a1 1 0 01-1-1v-2"/><path d="M8 8v8M11 8v8M14 8v8M17 8v8"/>',
    print: '<path d="M6 9V3h12v6M6 18H4a1 1 0 01-1-1v-6a2 2 0 012-2h14a2 2 0 012 2v6a1 1 0 01-1 1h-2"/><path d="M6 14h12v7H6z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18.5h2"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
    logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    tag: '<path d="M20.6 13.4L12 22l-9-9V4a1 1 0 011-1h9z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    branch: '<path d="M3 21h18M6 21V8l6-4 6 4v13"/><path d="M10 21v-6h4v6"/>',
    receipt: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    barcode: '<path d="M4 5v14M7.5 5v14M11 5v10M14.5 5v14M18 5v10M20.5 5v14"/>',
    edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/>',
    excel: '<path d="M4 4h11l5 5v11H4z"/><path d="M9 12l6 6M15 12l-6 6"/>',
    arrow: '<path d="M15 18l-6-6 6-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    refresh: '<path d="M21 12a9 9 0 11-3-6.7M21 3v6h-6"/>',
    down: '<path d="M12 3v14M6 13l6 6 6-6M4 21h16"/>',
    up: '<path d="M12 21V7M6 11l6-6 6 6M4 3h16"/>'
  };
  function icon(name, cls) {
    var p = ICONS[name] || ICONS.info;
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
  }
  APP.icon = icon;

  function appleMark(cls) {
    var id = "ab" + Math.random().toString(36).slice(2, 7);
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="currentColor" aria-label="Apple">' +
      '<defs><mask id="' + id + '"><rect width="24" height="24" fill="#fff"/>' +
      '<circle cx="20.4" cy="10.6" r="4.7" fill="#000"/></mask></defs>' +
      '<g mask="url(#' + id + ')">' +
      '<path d="M12.1 7.1c-1.2-1-2.6-1.5-4-1.3-2.7.4-4.4 2.7-4.4 5.7 0 4.1 2.7 8.4 5.3 8.4 1 0 1.6-.4 2.3-.4s1.3.4 2.3.4c2.6 0 5.3-4.3 5.3-8.4 0-3-1.7-5.3-4.4-5.7-1.4-.2-2.8.3-4 1.3z"/>' +
      '</g>' +
      '<path d="M13.4 5.9c.5-1.7 2-3 3.7-3.2.1 1.9-1.6 3.6-3.7 3.2z"/>' +
      '</svg>';
  }
  APP.appleMark = appleMark;


  /* ---------------- toast ---------------- */
  function toast(msg, kind) {
    var el = document.createElement("div");
    el.className = "toast " + (kind || "");
    el.innerHTML = (kind === "r" ? icon("x") : icon("check")) + "<span>" + esc(msg) + "</span>";
    $("#toasts").appendChild(el);
    setTimeout(function () { el.style.opacity = "0"; el.style.transition = "opacity .25s"; }, 2200);
    setTimeout(function () { el.remove(); }, 2600);
  }
  APP.toast = toast;

  /* ---------------- modal ---------------- */
  function modal(opts) {
    var root = $("#modal-root");
    var wrap = document.createElement("div");
    wrap.className = "modal";
    wrap.innerHTML =
      APP.trHTML(
      '<div class="mcard-modal ' + (opts.wide ? "wide" : "") + '" role="dialog" aria-modal="true">' +
        '<div class="m-head"><h2>' + esc(opts.title || "") + '</h2><button class="x-btn" data-close aria-label="إغلاق">' + icon("x") + "</button></div>" +
        '<div class="m-body">' + (opts.body || "") + "</div>" +
        (opts.foot === false ? "" : '<div class="m-foot">' + (opts.foot || "") + "</div>") +
      "</div>");
    root.appendChild(wrap);
    function close() { wrap.remove(); document.removeEventListener("keydown", onKey); }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    wrap.addEventListener("click", function (e) {
      if (e.target === wrap || e.target.closest("[data-close]")) close();
    });
    if (opts.onMount) opts.onMount(wrap, close);
    var first = wrap.querySelector("input,select,textarea");
    if (first && opts.focus !== false) setTimeout(function () { first.focus(); }, 60);
    return { el: wrap, close: close };
  }
  APP.modal = modal;

  /* ---------------- auth ---------------- */
  function hash(str) {
    if (window.crypto && crypto.subtle) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return pad(b.toString(16), 2); }).join("");
      });
    }
    var h = 0;
    for (var i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) | 0; }
    return Promise.resolve("x" + (h >>> 0).toString(16));
  }
  APP.hash = hash;

  function roleName(r) { return r === "owner" ? "المالك" : r === "cashier" ? "كاشير" : r === "tech" ? "فني صيانة" : "مستخدم"; }
  APP.roleName = roleName;

  function can(route) {
    var u = APP.user;
    if (!u) return false;
    if (u.role === "owner") return true;
    if (u.role === "cashier") return ["dashboard", "pos", "products", "maintenance", "accountsIn", "accountsOut"].indexOf(route) > -1;
    if (u.role === "tech") return ["dashboard", "maintenance"].indexOf(route) > -1;
    return false;
  }
  APP.can = can;

  function sessionSet(u) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ id: u.id, ts: Date.now() })); } catch (e) {}
  }
  function sessionClear() { try { localStorage.removeItem(SESSION_KEY); } catch (e) {} }

  function renderAuth() {
    var hasUsers = APP.db.users.length > 0;
    var app = $("#app");
    if (!hasUsers) {
      app.innerHTML = APP.trHTML(
        '<div class="auth"><div class="auth-mark">' + appleMark() + '</div><div class="auth-card">' +
          '<div class="a-logo">' + appleMark() + "</div>" +
          "<h1>تجهيز النظام</h1>" +
          '<div class="a-sub">أول مرة تفتح البرنامج · اعمل حساب المالك وبيانات المحل</div>' +
          '<div class="fields">' +
            '<div class="field"><label>اسم المحل</label><input class="input" id="su-store" value="ايفون هوم" placeholder="اسم المحل"></div>' +
            '<div class="field"><label>اسمك</label><input class="input" id="su-name" placeholder="مثال: أحمد رجب"></div>' +
            '<div class="field"><label>اسم المستخدم</label><input class="input" id="su-user" value="owner" autocomplete="username"></div>' +
            '<div class="field"><label>كلمة السر</label><input class="input" id="su-pass" type="password" autocomplete="new-password" placeholder="٦ حروف على الأقل"></div>' +
            '<button class="btn btn-primary btn-lg btn-block" id="su-go">إنشاء الحساب وبدء الشغل</button>' +
          "</div>" +
          '<div class="auth-foot">البيانات محفوظة على الجهاز ده · تقدر تعمل نسخة احتياطية من الإعدادات</div>' +
          '<div style="text-align:center;margin-top:10px"><button class="btn btn-sm btn-ghost" data-lang="1">' + (APP.lang === "en" ? "عربي" : "English") + "</button></div>" +
        "</div></div>");
      $("#su-go").onclick = function () {
        var store = $("#su-store").value.trim() || "ايفون هوم";
        var nm = $("#su-name").value.trim() || "المالك";
        var un = $("#su-user").value.trim() || "owner";
        var pw = $("#su-pass").value;
        if (pw.length < 6) return toast("كلمة السر ٦ حروف على الأقل", "r");
        if (APP.db.users.some(function (u) { return u.user === un; })) return toast("اسم المستخدم موجود", "r");
        hash(pw).then(function (h) {
          APP.db.settings.storeName = store;
          var br = { id: uid("br"), name: L("الفرع الرئيسي", "Main branch"), phone: "", address: "" };
          APP.db.branches.push(br);
          if (!APP.db.categories.length) {
            [[["موبايلات", "Phones"], "b"], [["شواحن", "Chargers"], "o"], [["وصلات", "Cables"], "t"], [["سماعات", "Headphones"], "v"], [["شاشات حماية", "Screen protectors"], "g"], [["جرابات", "Cases"], "y"], [["بلوجات", "Power adapters"], "r"]].forEach(function (c) {
              APP.db.categories.push({ id: uid("cat"), name: L(c[0][0], c[0][1]), color: c[1] });
            });
          }
          var u = { id: uid("u"), name: nm, user: un, pass: h, role: "owner", branchId: br.id, createdAt: nowISO() };
          APP.db.users.push(u);
          save();
          APP.user = u; sessionSet(u); APP.branch = br.id;
          toast("تم تجهيز النظام");
          renderApp();
        });
      };
      return;
    }
    app.innerHTML = APP.trHTML(
      '<div class="auth"><div class="auth-mark">' + appleMark() + '</div><div class="auth-card">' +
        '<div class="a-logo">' + appleMark() + "</div>" +
        "<h1>" + esc(APP.db.settings.storeName) + "</h1>" +
        '<div class="a-sub">' + esc(APP.db.settings.tagline) + " · تسجيل الدخول</div>" +
        '<div class="fields">' +
          '<div class="field"><label>اسم المستخدم</label><input class="input" id="li-user" autocomplete="username"></div>' +
          '<div class="field"><label>كلمة السر</label><input class="input" id="li-pass" type="password" autocomplete="current-password"></div>' +
          '<button class="btn btn-primary btn-lg btn-block" id="li-go">دخول</button>' +
        "</div>" +
        '<div class="auth-foot"><span dir="ltr">' + L("النسخة ", "Version ") + "v" + VERSION + "</span> · " + esc(APP.db.settings.phone || "") + "</div>" +
        '<div style="text-align:center;margin-top:10px"><button class="btn btn-sm btn-ghost" data-lang="1">' + (APP.lang === "en" ? "عربي" : "English") + "</button></div>" +
      "</div></div>");
    function doLogin() {
      var un = $("#li-user").value.trim(), pw = $("#li-pass").value;
      var u = APP.db.users.find(function (x) { return x.user.toLowerCase() === un.toLowerCase(); });
      if (!u) return toast("اسم المستخدم غير موجود", "r");
      hash(pw).then(function (h) {
        if (h !== u.pass) return toast("كلمة السر غلط", "r");
        APP.user = u; sessionSet(u);
        APP.branch = u.role === "owner" ? (APP.branch || "all") : u.branchId;
        renderApp();
      });
    }
    $("#li-go").onclick = doLogin;
    $("#li-pass").onkeydown = function (e) { if (e.key === "Enter") doLogin(); };
    $("#li-user").onkeydown = function (e) { if (e.key === "Enter") $("#li-pass").focus(); };
    setTimeout(function () { var f = $("#li-user"); if (f) f.focus(); }, 80);
  }

  /* ---------------- shell ---------------- */
  var NAV = [
    { id: "dashboard", label: "لوحة التحكم", ic: "dash" },
    { id: "pos", label: "نقطة البيع", ic: "pos" },
    { id: "products", label: "المنتجات", ic: "box" },
    { id: "receipts", label: "الفواتير", ic: "receipt" },
    { id: "suppliers", label: "الموردون", ic: "truck" },
    { id: "maintenance", label: "الصيانة", ic: "wrench" },
    { id: "accountsIn", label: "الوارد", ic: "down" },
    { id: "accountsOut", label: "الصادر", ic: "up" },
    { id: "reports", label: "التقارير", ic: "chart" },
    { id: "settings", label: "الإعدادات", ic: "gear" }
  ];
  APP.NAV = NAV;

  function pendingMaint() {
    return branchScope(APP.db.maint.filter(function (m) { return m.status === "pending"; })).length;
  }

  function renderApp() {
    if (!APP.user) return renderAuth();
    var routes = NAV.filter(function (n) { return can(n.id); });
    if (!can(APP.route)) APP.route = routes[0].id;
    var u = APP.user;
    var branchOpts = APP.db.branches.map(function (b) {
      return '<option value="' + esc(b.id) + '"' + (APP.branch === b.id ? " selected" : "") + ">" + esc(b.name) + "</option>";
    }).join("");
    if (u.role === "owner") branchOpts = '<option value="all"' + (APP.branch === "all" ? " selected" : "") + ">كل الفروع</option>" + branchOpts;

    var app = $("#app");
    app.innerHTML = APP.trHTML(
      '<div class="shell">' +
        '<aside class="sidebar">' +
          '<div class="brand"><div class="brand-mark">' + appleMark() + '</div><div class="brand-txt"><strong>' + esc(APP.db.settings.storeName) + "</strong><span>" + esc(APP.db.settings.tagline) + "</span></div></div>" +
          '<nav class="nav">' +
            routes.map(function (n) {
              var badge = "";
              if (n.id === "maintenance" && pendingMaint()) badge = '<span class="cnt">' + pendingMaint() + "</span>";
              return '<a class="nav-item' + (APP.route === n.id ? " active" : "") + '" href="#/' + n.id + '" data-nav="' + n.id + '">' + icon(n.ic) + "<span>" + n.label + "</span>" + badge + "</a>";
            }).join("") +
          "</nav>" +
          '<div class="side-foot">' +
            '<div class="user-chip"><div class="av">' + esc((u.name || "؟").trim().charAt(0)) + '</div><div><div class="u-nm">' + esc(u.name) + '</div><div class="u-rl">' + roleName(u.role) + '</div></div><button class="out" id="logout" title="خروج">' + icon("logout") + "</button></div>" +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 4px 0">' +
              '<button class="btn btn-sm btn-ghost" data-lang="1">' + (APP.lang === "en" ? "عربي" : "English") + "</button>" +
              '<span class="ver" style="margin:0" dir="ltr">' + L("النسخة ", "Version ") + "v" + VERSION + "</span>" +
            "</div>" +
          "</div>" +
        "</aside>" +
        '<div class="main">' +
          '<div class="topbar">' +
            '<div class="tb-brand"><div class="brand-mark">' + appleMark() + '</div><div><div class="tb-nm">' + esc(APP.db.settings.storeName) + '</div><div class="tb-sub">' + esc(branchLabel()) + "</div></div></div>" +
            '<div style="display:flex;gap:6px;align-items:center">' +
              (APP.db.branches.length > 1 && u.role === "owner" ? '<select class="select" id="branch-sel" style="width:auto;min-width:104px;padding:7px 26px 7px 8px;font-size:12px">' + branchOpts + "</select>" : "") +
              '<button class="btn btn-sm" data-lang="1">' + (APP.lang === "en" ? "ع" : "EN") + "</button>" +
              '<button class="icon-btn btn" id="logout2" title="خروج">' + icon("logout") + "</button>" +
            "</div>" +
          "</div>" +
          '<div class="page" id="view"></div>' +
        "</div>" +
      "</div>" +
      '<nav class="tabbar">' +
        ['dashboard', 'products', 'pos', 'maintenance', 'accountsIn', 'accountsOut'].filter(function (r) { return can(r); }).map(function (r) {
          var n = NAV.filter(function (x) { return x.id === r; })[0];
          if (r === "pos") return '<a href="#/pos" class="pos-fab' + (APP.route === "pos" ? " on" : "") + '"><span class="fab">' + icon("scan") + "</span><span>" + n.label + "</span></a>";
          return '<a href="#/' + r + '" class="' + (APP.route === r ? "on" : "") + '">' + icon(n.ic) + "<span>" + n.label + "</span></a>";
        }).join("") +
      "</nav>");

    $("#logout").onclick = logout;
    if ($("#logout2")) $("#logout2").onclick = logout;
    var bs = $("#branch-sel");
    if (bs) bs.onchange = function () { APP.branch = bs.value; renderApp(); };
    renderRoute();
  }

  function branchLabel() {
    if (APP.db.branches.length <= 1) return APP.tr(branchName((APP.db.branches[0] || {}).id));
    return APP.branch === "all" ? APP.tr("كل الفروع") : APP.tr(branchName(APP.branch));
  }
  APP.branchLabel = branchLabel;

  function logout() {
    modal({
      title: "تسجيل الخروج",
      body: '<p style="font-size:13px;color:var(--muted)">هتقفل الجلسة وترجع لشاشة الدخول. البيانات محفوظة.</p>',
      foot: '<button class="btn" data-close>إلغاء</button><button class="btn btn-danger" id="lo-yes">خروج</button>',
      onMount: function (el, close) {
        el.querySelector("#lo-yes").onclick = function () { APP.user = null; sessionClear(); close(); renderAuth(); };
      }
    });
  }

  function renderRoute() {
    var view = $("#view");
    if (!view) return;
    var fn = {
      dashboard: window.ViewDashboard, pos: window.ViewPOS, products: window.ViewProducts,
      receipts: window.ViewReceipts, suppliers: window.ViewSuppliers,
      maintenance: window.ViewMaint, accountsIn: window.ViewAccountsIn, accountsOut: window.ViewAccountsOut, reports: window.ViewReports,
      settings: window.ViewSettings
    }[APP.route];
    view.classList.toggle("view-wall", APP.route === "dashboard");
    view.innerHTML = fn ? APP.trHTML(fn()) : "";
    if (window.afterRender && window.afterRender[APP.route]) window.afterRender[APP.route](view);
  }
  APP.renderRoute = renderRoute;
  APP.render = renderApp;

  /* ---------------- routing ---------------- */
  function go(route) {
    if (!can(route)) return;
    APP.route = route;
    if (location.hash !== "#/" + route) location.hash = "#/" + route;
    renderApp();
    window.scrollTo(0, 0);
  }
  APP.go = go;

  function readHash() {
    var m = /^#\/([A-Za-z]+)/.exec(location.hash || "");
    return m ? m[1] : "dashboard";
  }

  /* ---------------- dashboard ---------------- */
  function salesIn(range) {
    var list = branchScope(APP.db.sales);
    if (!range) return list;
    return list.filter(function (s) { return new Date(s.ts) >= range; });
  }
  APP.salesIn = salesIn;

  function sum(list, f) { return list.reduce(function (a, x) { return a + (f ? f(x) : 1); }, 0); }

  function kpiToday() {
    var today = startOfDay(new Date());
    var s = salesIn(today);
    var total = sum(s, function (x) { return x.total; });
    var cost = sum(s, function (x) { return sum(x.lines, function (l) { return (l.cost || 0) * (l.qty || 1); }); });
    var m = branchScope(APP.db.maint.filter(function (x) { return x.status === "delivered" && new Date(x.deliveredAt || x.ts) >= today; }));
    var maintIn = sum(m, function (x) { return x.price; });
    return { sales: total, count: s.length, profit: total - cost, maint: maintIn, items: sum(s, function (x) { return sum(x.lines, function (l) { return l.qty || 1; }); }) };
  }

  function kpiStrip(k) {
    function cell(cls, ic, lb, val, sub) {
      return '<div class="hkpi"><span class="h-ic ' + cls + '">' + icon(ic) + '</span><div>' +
        '<div class="h-lb">' + lb + '</div>' +
        '<div class="h-val num">' + val + '</div>' +
        '<div class="h-sub">' + sub + '</div></div></div>';
    }
    return '<div class="hkpis">' +
      cell('g', 'cash', L("إيرادات اليوم", "Revenue today"), money0(k.sales), k.count + " " + L("فاتورة", "invoices") + " · " + L("صيانة", "service") + " " + money0(k.maint)) +
      cell('v', 'chart', L("ربح اليوم", "Profit today"), money0(k.profit), L("بعد تكلفة البضاعة", "after cost of goods")) +
      cell('o', 'box', L("قطع اتباعت", "Pieces sold"), String(k.items), L("النهاردة", "today")) +
    '</div>';
  }

  window.ViewDashboard = function () {
    var k = kpiToday();
    var pend = branchScope(APP.db.maint.filter(function (m) { return m.status === "pending"; }));
    var hh = new Date().getHours();
    var greet = hh < 12 ? L("صباح الخير، ", "Good morning, ") : L("مساء الخير، ", "Good evening, ");
    var first = (APP.user.name || "").split(" ")[0];

    var Q = [
      { id: "pos", cls: "sale", ic: "pos" },
      { id: "products", cls: "prd", ic: "box" },
      { id: "maintenance", cls: "mnt", ic: "wrench" },
      { id: "accountsIn", cls: "acc", ic: "down" },
      { id: "accountsOut", cls: "acc", ic: "up" },
      { id: "reports", cls: "rep", ic: "chart" },
      { id: "settings", cls: "set", ic: "gear" }
    ].filter(function (q) { return can(q.id); });
    function navLabel(id) { var n = NAV.filter(function (x) { return x.id === id; })[0]; return n ? n.label : id; }
    function tile(q) {
      return '<a class="ltile" href="#/' + q.id + '">' +
        '<span class="lic ' + q.cls + '">' + icon(q.ic) + '</span>' +
        '<span class="lt-nm">' + esc(navLabel(q.id)) + '</span></a>';
    }
    var half = Math.ceil(Q.length / 2);
    var right = Q.slice(0, half), left = Q.slice(half);

    return '<div class="gline">' +
        '<span class="g1">' + esc(APP.db.settings.storeName) + '</span>' +
        '<span class="g2">' + greet + '<b>' + esc(first) + '</b></span>' +
      '</div>' +

      kpiStrip(k) +

      '<div class="launch">' +
        '<div class="lcol">' + right.map(tile).join("") + '</div>' +
        '<div class="apple-center" aria-hidden="true">' + appleMark() + '</div>' +
        '<div class="lcol">' + left.map(tile).join("") + '</div>' +
      '</div>' +

      '<div class="wallbar">' +
        '<div class="wb-l"><span class="wb-lb">الفاتورة</span><span class="chip b" id="wb-count">0</span>' +
          '<b class="wb-tot num" id="wb-tot">' + money0(0) + '</b></div>' +
        '<div class="wb-m">' + L("اليوم", "Today") + ' <b class="num">' + money0(k.sales) + '</b> · ' + k.count + ' ' + L("فواتير", "invoices") +
          (pend.length ? ' · ' + L("صيانة", "Service") + ' <b class="num">' + pend.length + '</b>' : '') + '</div>' +
        '<div class="wb-r">' +
          '<a class="btn wb-scan" href="#/pos" aria-label="' + esc(L("مسح باركود", "Scan barcode")) + '">' + icon("scan") + '</a>' +
          '<a class="btn btn-primary" href="#/pos">' + L("متابعة الفاتورة", "Open invoice") + '</a>' +
        '</div>' +
      '</div>';
  };

  window.afterRender = window.afterRender || {};
  window.afterRender.dashboard = function (view) {
    var n = APP.cart.length;
    var tot = APP.cart.reduce(function (a, l) { return a + l.price * (l.qty || 1); }, 0);
    var c = view.querySelector("#wb-count"); if (c) c.textContent = n;
    var t = view.querySelector("#wb-tot"); if (t) t.textContent = money0(tot);
  };

  /* ---------------- demo data ---------------- */
  function seedDemo() {
    var br = APP.db.branches[0];
    var cats = [
      { name: "موبايلات", color: "b" }, { name: "شواحن", color: "o" }, { name: "وصلات", color: "t" },
      { name: "سماعات", color: "v" }, { name: "شاشات حماية", color: "g" }, { name: "جرابات", color: "y" }, { name: "بلوجات", color: "r" }
    ];
    cats.forEach(function (c) {
      if (!APP.db.categories.some(function (x) { return x.name === c.name; }))
        APP.db.categories.push({ id: uid("cat"), name: c.name, color: c.color });
    });
    function cid(n) { var c = APP.db.categories.find(function (x) { return x.name === n; }); return c ? c.id : APP.db.categories[0].id; }
    var demo = [
      ["شاحن سامسونج 25 وات أصلي", "شواحن", 210, 320, 14],
      ["شاحن آيفون 20 وات", "شواحن", 240, 380, 9],
      ["شاحن بلوجات 33 وات Type-C", "بلوجات", 180, 275, 20],
      ["وصلة Type-C to Type-C ١ متر", "وصلات", 45, 90, 32],
      ["وصلة USB to iPhone ٢ متر", "وصلات", 55, 110, 18],
      ["سماعة سلكية Samsung AKG", "سماعات", 90, 160, 12],
      ["إيربودز Pro مقلد درجة أولى", "سماعات", 380, 650, 2],
      ["شاشة حماية زجاج 9D", "شاشات حماية", 18, 60, 60],
      ["شاشة حماية نانو سيراميك", "شاشات حماية", 25, 80, 0],
      ["جراب سيليكون شفاف", "جرابات", 30, 75, 40],
      ["جراب كفر حماية أسود", "جرابات", 45, 110, 22],
      ["موبايل Redmi A3 64 جيجا", "موبايلات", 3400, 4100, 2],
      ["موبايل Infinix Hot 40i", "موبايلات", 4200, 5100, 1]
    ];
    demo.forEach(function (d, i) {
      var code = "P" + pad(1001 + i, 4);
      var p = { id: uid("p"), code: code, name: d[0], categoryId: cid(d[1]), cost: d[2], price: d[3], createdAt: nowISO(), active: true };
      APP.db.products.push(p);
      for (var q = 0; q < d[4]; q++) {
        APP.db.pieces.push({ id: uid("pc"), code: nextPieceCode(), productId: p.id, price: p.price, branchId: br.id, status: "in", createdAt: nowISO() });
      }
    });
    /* suppliers */
    [["شركة النور للاكسسوارات", "01001234567", "جملة شواحن ووصلات"],
     ["مؤسسة السعد للتوكيلات", "01122334455", "موبايلات وسامسونج"]].forEach(function (x) {
      if (!APP.db.suppliers.some(function (s) { return s.name === x[0]; }))
        APP.db.suppliers.push({ id: uid("sup"), name: x[0], phone: x[1], company: x[2], note: "", createdAt: nowISO() });
    });
    /* realistic starting numbers for the demo */
    APP.db.seq.sale = 1000;
    APP.db.seq.maint = 40;
    APP.db.seq.receipt = 100;
    /* a couple of sales today */
    for (var s = 0; s < 3; s++) {
      var picks = APP.db.products.map(function (p) {
        return APP.db.pieces.find(function (x) { return x.productId === p.id && x.status === "in"; });
      }).filter(Boolean).slice(s * 2, s * 2 + 2);
      if (picks.length < 2) break;
      var no = nextNo("sale");
      var lines = picks.map(function (pc) {
        var pr = prodById(pc.productId);
        pc.status = "sold";
        return { productId: pr.id, code: pc.code, name: pr.name, price: pc.price, cost: pr.cost, qty: 1, discount: 0, saleId: null };
      });
      var subtotal = sum(lines, function (l) { return l.price * l.qty; });
      var sale = { id: uid("s"), no: no, ts: new Date(Date.now() - (s * 47 + 20) * 60000).toISOString(), branchId: br.id, userId: APP.user.id, lines: lines, subtotal: subtotal, discount: 0, total: subtotal, method: s === 1 ? "wallet" : "cash", wallet: s === 1 ? "فودافون كاش" : "", customer: "", note: "" };
      lines.forEach(function (l) { l.saleId = sale.id; });
      APP.db.sales.push(sale);
      APP.db.entries.push({ id: uid("e"), ts: sale.ts, branchId: br.id, type: "in", cat: "وارد", amount: sale.total, note: "فاتورة #" + sale.no, ref: sale.id, userId: APP.user.id });
    }
    /* maintenance */
    var mdemo = [
      ["محمد سيد", "01001234567", "Samsung", "A54", "أسود", "شاشة مكسورة", 850, "pending"],
      ["هدى عبد الله", "01122334455", "iPhone", "11", "أبيض", "بطارية بتنزل بسرعة", 600, "pending"],
      ["كريم فتحي", "01233445566", "Redmi", "Note 12", "أزرق", "مدخل الشحن مش بيشحن", 250, "delivered"]
    ];
    mdemo.forEach(function (m, i) {
      var no = nextNo("maint");
      var t = { id: uid("m"), no: no, ts: new Date(Date.now() - (i * 90 + 30) * 60000).toISOString(), branchId: br.id, userId: APP.user.id, customer: m[0], phone: m[1], brand: m[2], model: m[3], color: m[4], issue: m[5], price: m[6], status: m[7], deliveredAt: m[7] === "delivered" ? nowISO() : null, note: "" };
      APP.db.maint.push(t);
      if (t.status === "delivered") APP.db.entries.push({ id: uid("e"), ts: t.deliveredAt, branchId: br.id, type: "in", cat: "صيانات", amount: t.price, note: "صيانة #" + t.no + " · " + t.brand + " " + t.model, ref: t.id, userId: APP.user.id });
    });
    /* expenses */
    [["إيجارات", 3000, "إيجار المحل — ديسمبر"], ["مرتبات", 2500, "مرتب الفني"], ["صادر", 1200, "بضاعة من التاجر"]].forEach(function (e) {
      APP.db.entries.push({ id: uid("e"), ts: new Date(Date.now() - 6 * 3600000).toISOString(), branchId: br.id, type: "out", cat: e[0], amount: e[1], note: e[2], ref: "", userId: APP.user.id });
    });
    /* extra suppliers */
    [["شركة الأمانة للموبايلات", "01277889900", "موبايلات صيني وتوكيلات"],
     ["مؤسسة الصفا للتوزيع", "01099887766", "جرابات وشاشات حماية"]].forEach(function (x) {
      if (!APP.db.suppliers.some(function (s) { return s.name === x[0]; }))
        APP.db.suppliers.push({ id: uid("sup"), name: x[0], phone: x[1], company: x[2], note: "", createdAt: nowISO() });
    });
    /* sales across the last week so reports look alive */
    var custNames = ["عمرو حسن", "سارة محمد", "خالد إبراهيم", "منى عبد الرحمن", "يوسف طارق", "نور الدين"];
    for (var d = 1; d <= 6; d++) {
      for (var j = 0; j < 2; j++) {
        var avail = APP.db.pieces.filter(function (x) { return x.status === "in"; });
        if (avail.length < 2) break;
        var pick = avail.slice(j, j + 2);
        if (!pick.length) break;
        var ls = pick.map(function (pc) {
          var pr = prodById(pc.productId);
          pc.status = "sold";
          return { productId: pr.id, code: pc.code, name: pr.name, price: pc.price, cost: pr.cost, qty: 1, discount: 0, saleId: null };
        });
        var sub2 = sum(ls, function (l) { return l.price * l.qty; });
        var when = new Date(); when.setDate(when.getDate() - d); when.setHours(11 + j * 4, 15 + j * 9, 0, 0);
        var m2 = ["cash", "wallet", "cash"][(d + j) % 3];
        var sl = { id: uid("s"), no: nextNo("sale"), ts: when.toISOString(), branchId: br.id, userId: APP.user.id, lines: ls, subtotal: sub2, discount: 0, total: sub2, method: m2, wallet: m2 === "wallet" ? "فودافون كاش" : "", customer: custNames[(d + j) % custNames.length], note: "" };
        ls.forEach(function (l) { l.saleId = sl.id; });
        APP.db.sales.push(sl);
        APP.db.entries.push({ id: uid("e"), ts: sl.ts, branchId: br.id, type: "in", cat: "وارد", amount: sl.total, note: "فاتورة #" + sl.no, ref: sl.id, userId: APP.user.id });
      }
    }
    /* purchase invoices (توريد) with their barcodes */
    var supList = APP.db.suppliers.map(function (x) { return x.id; });
    for (var rr = 0; rr < 2; rr++) {
      var rlines = [];
      APP.db.products.slice(rr * 3, rr * 3 + 2).forEach(function (p) {
        var qty = 3 + rr;
        var codes = [];
        for (var k = 0; k < qty; k++) {
          var pc2 = { id: uid("pc"), code: nextPieceCode(), productId: p.id, price: p.price, branchId: br.id, status: "in", createdAt: nowISO() };
          APP.db.pieces.push(pc2); codes.push(pc2.code);
        }
        rlines.push({ productId: p.id, name: p.name, qty: qty, cost: p.cost, codes: codes });
      });
      var rno = nextNo("receipt");
      var rtot = rlines.reduce(function (a, l) { return a + l.cost * l.qty; }, 0);
      var rts = new Date(Date.now() - (rr + 1) * 26 * 3600000).toISOString();
      var rec = { id: uid("rc"), no: rno, ts: rts, supplierId: supList[rr] || "", supplierName: "", branchId: br.id, lines: rlines, total: rtot, userId: APP.user.id };
      APP.db.receipts.push(rec);
      APP.db.entries.push({ id: uid("e"), ts: rts, branchId: br.id, type: "out", cat: "صادر", amount: rtot, note: "فاتورة توريد " + rno, ref: rec.id, userId: APP.user.id });
    }
    /* a couple more expenses */
    [["مصاريف تشغيل", 450, "كهرباء المحل"], ["صادر", 900, "قطع غيار صيانة"]].forEach(function (e) {
      APP.db.entries.push({ id: uid("e"), ts: new Date(Date.now() - 2 * 86400000).toISOString(), branchId: br.id, type: "out", cat: e[0], amount: e[1], note: e[2], ref: "", userId: APP.user.id });
    });
    save();
  }
  APP.seedDemo = seedDemo;

  /* ---------------- boot ---------------- */
  APP.boot = function () {
    if (APP.loadLang) APP.loadLang();
    load();
    window.addEventListener("hashchange", function () {
      var r = readHash();
      if (r !== APP.route && can(r)) { APP.route = r; renderApp(); }
    });
    document.body.addEventListener("click", function (e) {
      var lb = e.target.closest && e.target.closest("[data-lang]");
      if (lb) { APP.setLang(APP.lang === "en" ? "ar" : "en"); }
    });
    var sess = null;
    try { sess = JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) {}
    if (sess && sess.id) {
      var u = APP.db.users.find(function (x) { return x.id === sess.id; });
      if (u) {
        APP.user = u;
        APP.branch = u.role === "owner" ? "all" : u.branchId;
        APP.route = readHash();
        return renderApp();
      }
    }
    renderAuth();
  };

  function downloadCSV(filename, rows) {
    var csv = "\ufeff" + rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\r\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 600);
  }
  APP.downloadCSV = downloadCSV;

  APP.helpers = { L: L, esc: esc, money: money, money0: money0, num: num, uid: uid, fmtDate: fmtDate, fmtTime: fmtTime, fmtDT: fmtDT, sum: sum, startOfDay: startOfDay, daysAgo: daysAgo, isToday: isToday, dayKey: dayKey, pad: pad, nowISO: nowISO, nextNo: nextNo, nextPieceCode: nextPieceCode, catName: catName, prodById: prodById, catById: catById, branchName: branchName, branchById: branchById, branchLabel: branchLabel, inStock: inStock, stockOf: stockOf, freePiece: freePiece, branchScope: branchScope };
})();
