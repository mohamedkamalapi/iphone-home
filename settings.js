/* ============ الإعدادات ============ */
(function () {
  "use strict";
  var H = APP.helpers;
  var esc = H.esc, money = H.money, money0 = H.money0, num = H.num;
  var SV = { tab: "store" };
  APP.SV = SV;

  function isOwner() { return APP.user.role === "owner"; }

  window.ViewSettings = function () {
    if (!isOwner()) return '<div class="page-head"><div class="lead"><h1>الإعدادات</h1></div></div><div class="card"><div class="empty">الإعدادات للمالك بس</div></div>';
    var s = APP.db.settings;
    var tabs = [["store", "بيانات المحل"], ["print", "شكل الطباعة"], ["branches", "الفروع"], ["users", "المستخدمين"], ["cats", "الفئات"], ["backup", "النسخ الاحتياطي"]];
    return '<div class="page-head"><div class="lead"><h1>الإعدادات</h1><div class="sub">كل حاجة في النظام قابلة للتعديل من هنا</div></div></div>' +
      '<div class="tabs">' + tabs.map(function (t) { return '<button data-stab="' + t[0] + '" class="' + (SV.tab === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("") + "</div>" +
      (SV.tab === "store" ? storePane(s) : SV.tab === "print" ? printPane(s) : SV.tab === "branches" ? branchesPane() : SV.tab === "users" ? usersPane() : SV.tab === "cats" ? catsPane() : backupPane());
  };

  function storePane(s) {
    return '<div class="cols-2"><div class="card"><div class="card-head"><h2>' + APP.icon("info") + ' بيانات المحل</h2></div><div class="card-body">' +
      '<div class="form-grid">' +
        '<div class="field full"><label>اسم المحل</label><input class="input" id="s-name" value="' + esc(s.storeName) + '"></div>' +
        '<div class="field full"><label>الوصف تحت الاسم</label><input class="input" id="s-tag" value="' + esc(s.tagline) + '"></div>' +
        '<div class="field"><label>رقم الموبايل</label><input class="input num" id="s-phone" value="' + esc(s.phone) + '" placeholder="01xxxxxxxxx"></div>' +
        '<div class="field"><label>العنوان</label><input class="input" id="s-addr" value="' + esc(s.address) + '"></div>' +
        '<div class="field full"><label>المحافظات المتاحة في الدفع</label><input class="input" id="s-wallets" value="' + esc(s.wallets) + '" placeholder="فودافون كاش، إنستاباي"></div>' +
      "</div>" +
      '<div style="margin-top:14px"><button class="btn btn-primary" id="s-save">حفظ البيانات</button></div>' +
      "</div></div>" +
      '<div class="card"><div class="card-head"><h2>' + APP.icon("gear") + ' عن البرنامج</h2></div><div class="card-body">' +
        '<div class="kv"><span>النسخة</span><b>' + APP.VERSION + "</b></div>" +
        '<div class="kv"><span>الأصناف</span><b class="num">' + APP.db.products.length + "</b></div>" +
        '<div class="kv"><span>القطع في المخزن</span><b class="num">' + APP.db.pieces.filter(function (p) { return p.status === "in"; }).length + "</b></div>" +
        '<div class="kv"><span>الفواتير</span><b class="num">' + APP.db.sales.length + "</b></div>" +
        '<div class="kv"><span>الفروع</span><b class="num">' + APP.db.branches.length + "</b></div>" +
        '<div class="kv"><span>المستخدمين</span><b class="num">' + APP.db.users.length + "</b></div>" +
        '<div class="hint" style="margin-top:12px">البيانات محفوظة على الجهاز ده. للشغل على أكتر من جهاز بنفس الوقت محتاجين نسخة سحابية (سيرفر) — بنجهزها.</div>' +
      "</div></div></div>";
  }

  function printPane(s) {
    return '<div class="cols-2"><div class="card"><div class="card-head"><h2>' + APP.icon("print") + ' إيصال البيع</h2></div><div class="card-body">' +
      '<div class="form-grid">' +
        '<div class="field full"><label>كلام أسفل الريسيت</label><textarea class="input" id="s-foot" rows="2">' + esc(s.footer) + "</textarea></div>" +
        '<div class="field"><label>عرض ورق الريسيت</label><select class="select" id="s-rw"><option value="80"' + (s.receiptWidth !== "58" ? " selected" : "") + '>٨٠ مم (طابعة حرارية)</option><option value="58"' + (s.receiptWidth === "58" ? " selected" : "") + ">٥٨ مم</option></select></div>" +
        '<div class="field"><label>اسم الكاشير على الريسيت</label><select class="select" id="s-cash"><option value="1"' + (s.showNameOnReceipt ? " selected" : "") + '>يظهر</option><option value="0"' + (s.showNameOnReceipt ? "" : " selected") + ">مايظهرش</option></select></div>" +
      "</div>" +
      '<div style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-primary" id="s-print-save">حفظ</button><button class="btn" id="s-prev-receipt">معاينة ريسيت</button></div>' +
      "</div></div>" +
      '<div class="card"><div class="card-head"><h2>' + APP.icon("barcode") + ' ملصق الباركود</h2></div><div class="card-body">' +
        '<div class="form-grid">' +
          '<div class="field"><label>عدد الملصقات في الصف</label><select class="select" id="s-lc">' + [2, 3, 4].map(function (n) { return '<option value="' + n + '"' + (s.labelCols === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></div>" +
          '<div class="field"><label>السعر على الملصق</label><select class="select" id="s-lp"><option value="1"' + (s.showPriceOnLabel ? " selected" : "") + '>يظهر</option><option value="0"' + (s.showPriceOnLabel ? "" : " selected") + ">مايظهرش</option></select></div>" +
        "</div>" +
        '<div style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-primary" id="s-label-save">حفظ</button><button class="btn" id="s-prev-label">معاينة ملصق</button></div>' +
        '<div class="hint" style="margin-top:10px">كل قطعة ليها باركود فريد مطبوع عليه سعرها — تقدر تولّد ٢٠ باركود لـ٢٠ شاشة مرة واحدة.</div>' +
      "</div></div></div>";
  }

  function branchesPane() {
    return '<div class="card"><div class="card-head"><h2>' + APP.icon("branch") + ' الفروع</h2><button class="btn btn-sm btn-primary" id="br-new">' + APP.icon("plus") + " فرع جديد</button></div>" +
      '<div class="list">' + APP.db.branches.map(function (b) {
        var cnt = APP.db.pieces.filter(function (p) { return p.status === "in" && p.branchId === b.id; }).length;
        return '<div class="li"><div class="av">' + APP.icon("branch") + '</div><div class="l-main"><div class="l-nm">' + esc(b.name) + '</div><div class="l-sub">' + esc(b.phone || "بدون رقم") + " · " + cnt + " قطعة</div></div>" +
          '<button class="btn btn-sm btn-ghost" data-br-edit="' + esc(b.id) + '">' + APP.icon("edit") + "</button></div>";
      }).join("") + "</div></div>";
  }

  function usersPane() {
    return '<div class="card"><div class="card-head"><h2>' + APP.icon("user") + ' المستخدمين</h2><button class="btn btn-sm btn-primary" id="us-new">' + APP.icon("plus") + " مستخدم جديد</button></div>" +
      '<div class="list">' + APP.db.users.map(function (u) {
        return '<div class="li"><div class="av">' + esc(u.name.charAt(0)) + '</div><div class="l-main"><div class="l-nm">' + esc(u.name) + ' <span class="chip b" style="font-size:9.5px">' + APP.roleName(u.role) + '</span></div><div class="l-sub num">' + esc(u.user) + " · " + esc(H.branchName(u.branchId)) + "</div></div>" +
          '<button class="btn btn-sm btn-ghost" data-us-edit="' + esc(u.id) + '">' + APP.icon("edit") + "</button></div>";
      }).join("") + "</div></div>";
  }

  function catsPane() {
    return '<div class="card"><div class="card-head"><h2>' + APP.icon("layers") + ' الفئات</h2><button class="btn btn-sm btn-primary" id="cat-new">' + APP.icon("plus") + " فئة جديدة</button></div>" +
      '<div class="list">' + APP.db.categories.map(function (c) {
        var n = APP.db.products.filter(function (p) { return p.categoryId === c.id; }).length;
        return '<div class="li"><div class="av"><span class="chip ' + esc(c.color) + '">' + esc(c.name.charAt(0)) + '</span></div><div class="l-main"><div class="l-nm">' + esc(c.name) + '</div><div class="l-sub">' + n + " صنف</div></div>" +
          '<button class="btn btn-sm btn-ghost" data-cat-edit="' + esc(c.id) + '">' + APP.icon("edit") + "</button></div>";
      }).join("") + "</div></div>";
  }

  function backupPane() {
    return '<div class="cols-2">' +
      '<div class="card"><div class="card-head"><h2>' + APP.icon("down") + ' نسخة احتياطية</h2></div><div class="card-body">' +
        '<p style="font-size:12.5px;color:var(--muted);margin-bottom:12px">نزّل ملف فيه كل بيانات المحل (منتجات، باركودات، فواتير، صيانة، حسابات) واحتفظ بيه. ترجّعه في أي وقت أو على جهاز تاني.</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" id="bk-out">' + APP.icon("down") + " تنزيل نسخة</button>" +
        '<button class="btn" id="bk-in">' + APP.icon("up") + " استرجاع نسخة</button></div>" +
        '<input type="file" id="bk-file" accept="application/json" class="hide">' +
      "</div></div>" +
      '<div class="card"><div class="card-head"><h2>' + APP.icon("info") + ' بيانات تجريبية</h2></div><div class="card-body">' +
        '<p style="font-size:12.5px;color:var(--muted);margin-bottom:12px">لو عايز تشوف البرنامج شغال بمنتجات وفواتير جاهزة (للعرض على عميل مثلًا). بتضاف جنب بياناتك.</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="demo-add">إضافة بيانات تجريبية</button>' +
        '<button class="btn btn-danger" id="wipe">مسح كل البيانات</button></div>' +
      "</div></div></div>";
  }

  /* ---------- actions ---------- */
  function saveSettings(patch) {
    Object.keys(patch).forEach(function (k) { APP.db.settings[k] = patch[k]; });
    localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
    APP.toast("تم الحفظ"); APP.render();
  }

  function branchModal(id) {
    var b = id ? H.branchById(id) : { name: "", phone: "", address: "" };
    var m = APP.modal({
      title: id ? "تعديل فرع" : "فرع جديد",
      body: '<div class="form-grid"><div class="field full"><label>اسم الفرع</label><input class="input" id="b-nm" value="' + esc(b.name) + '"></div>' +
        '<div class="field"><label>رقم الموبايل</label><input class="input num" id="b-ph" value="' + esc(b.phone) + '"></div>' +
        '<div class="field"><label>العنوان</label><input class="input" id="b-ad" value="' + esc(b.address) + '"></div></div>',
      foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-primary" id="b-save">حفظ</button>'
    });
    m.el.querySelector("#b-save").onclick = function () {
      var nm = m.el.querySelector("#b-nm").value.trim();
      if (!nm) return APP.toast("اكتب اسم الفرع", "r");
      if (id) { b.name = nm; b.phone = m.el.querySelector("#b-ph").value; b.address = m.el.querySelector("#b-ad").value; }
      else APP.db.branches.push({ id: H.uid("br"), name: nm, phone: m.el.querySelector("#b-ph").value, address: m.el.querySelector("#b-ad").value });
      localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
      m.close(); APP.toast("تم الحفظ"); APP.render();
    };
  }

  function userModal(id) {
    var u = id ? APP.db.users.find(function (x) { return x.id === id; }) : { name: "", user: "", role: "cashier", branchId: APP.db.branches[0].id };
    var m = APP.modal({
      title: id ? "تعديل مستخدم" : "مستخدم جديد",
      body: '<div class="form-grid">' +
        '<div class="field"><label>الاسم</label><input class="input" id="u-nm" value="' + esc(u.name) + '"></div>' +
        '<div class="field"><label>اسم المستخدم</label><input class="input" id="u-un" value="' + esc(u.user) + '"></div>' +
        '<div class="field"><label>الصلاحية</label><select class="select" id="u-role">' +
          [["owner", "المالك — كل حاجة"], ["cashier", "كاشير — بيع وصيانة"], ["tech", "فني صيانة — صيانة بس"]].map(function (r) { return '<option value="' + r[0] + '"' + (u.role === r[0] ? " selected" : "") + ">" + r[1] + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label>الفرع</label><select class="select" id="u-br">' + APP.db.branches.map(function (b) { return '<option value="' + esc(b.id) + '"' + (u.branchId === b.id ? " selected" : "") + ">" + esc(b.name) + "</option>"; }).join("") + "</select></div>" +
        '<div class="field full"><label>' + (id ? "كلمة سر جديدة (اختياري)" : "كلمة السر") + '</label><input class="input" id="u-pw" type="password" placeholder="' + (id ? "سيبها فاضية لو مش هتتغير" : "٦ حروف على الأقل") + '"></div>' +
      "</div>",
      foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-primary" id="u-save">حفظ</button>'
    });
    m.el.querySelector("#u-save").onclick = function () {
      var nm = m.el.querySelector("#u-nm").value.trim(), un = m.el.querySelector("#u-un").value.trim(), pw = m.el.querySelector("#u-pw").value;
      if (!nm || !un) return APP.toast("اكتب الاسم واسم المستخدم", "r");
      if (APP.db.users.some(function (x) { return x.user.toLowerCase() === un.toLowerCase() && x.id !== id; })) return APP.toast("اسم المستخدم موجود", "r");
      if (!id && pw.length < 6) return APP.toast("كلمة السر ٦ حروف على الأقل", "r");
      var go = function (h) {
        if (id) { u.name = nm; u.user = un; u.role = m.el.querySelector("#u-role").value; u.branchId = m.el.querySelector("#u-br").value; if (h) u.pass = h; }
        else APP.db.users.push({ id: H.uid("u"), name: nm, user: un, pass: h, role: m.el.querySelector("#u-role").value, branchId: m.el.querySelector("#u-br").value, createdAt: H.nowISO() });
        localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
        m.close(); APP.toast("تم الحفظ"); APP.render();
      };
      if (pw) APP.hash(pw).then(go); else go(null);
    };
  }

  function catModal(id) {
    var c = id ? H.catById(id) : { name: "", color: "b" };
    var colors = ["b", "g", "v", "t", "o", "r", "y"];
    var m = APP.modal({
      title: id ? "تعديل فئة" : "فئة جديدة",
      body: '<div class="form-grid"><div class="field full"><label>اسم الفئة</label><input class="input" id="c-nm" value="' + esc(c.name) + '"></div>' +
        '<div class="field full"><label>اللون</label><div style="display:flex;gap:6px">' + colors.map(function (k) {
          return '<button class="chip ' + k + '" data-col="' + k + '" style="padding:7px 12px;border:' + (c.color === k ? "2px solid var(--ink)" : "1px solid var(--line)") + '">' + k.toUpperCase() + "</button>";
        }).join("") + "</div></div></div>",
      foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-primary" id="c-save">حفظ</button>'
    });
    var col = c.color;
    m.el.querySelectorAll("[data-col]").forEach(function (b) {
      b.onclick = function () { col = b.dataset.col; m.el.querySelectorAll("[data-col]").forEach(function (x) { x.style.border = x.dataset.col === col ? "2px solid var(--ink)" : "1px solid var(--line)"; }); };
    });
    m.el.querySelector("#c-save").onclick = function () {
      var nm = m.el.querySelector("#c-nm").value.trim();
      if (!nm) return APP.toast("اكتب اسم الفئة", "r");
      if (id) { c.name = nm; c.color = col; }
      else APP.db.categories.push({ id: H.uid("cat"), name: nm, color: col });
      localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
      m.close(); APP.toast("تم الحفظ"); APP.render();
    };
  }

  window.afterRender.settings = function (view) {
    view.querySelectorAll("[data-stab]").forEach(function (b) { b.onclick = function () { SV.tab = b.dataset.stab; APP.renderRoute(); }; });
    var on = function (id, fn) { var el = view.querySelector("#" + id); if (el) el.onclick = fn; };
    on("s-save", function () {
      saveSettings({
        storeName: view.querySelector("#s-name").value.trim() || "محل الموبايل",
        tagline: view.querySelector("#s-tag").value.trim(),
        phone: view.querySelector("#s-phone").value.trim(),
        address: view.querySelector("#s-addr").value.trim(),
        wallets: view.querySelector("#s-wallets").value.trim()
      });
    });
    on("s-print-save", function () {
      saveSettings({ footer: view.querySelector("#s-foot").value, receiptWidth: view.querySelector("#s-rw").value, showNameOnReceipt: view.querySelector("#s-cash").value === "1" });
    });
    on("s-label-save", function () {
      saveSettings({ labelCols: Number(view.querySelector("#s-lc").value), showPriceOnLabel: view.querySelector("#s-lp").value === "1" });
    });
    on("s-prev-receipt", function () { APP.printReceipt(APP.db.sales.slice(-1)[0] || fakeSale(), true); });
    on("s-prev-label", function () {
      var pc = APP.db.pieces.filter(function (p) { return p.status === "in"; }).slice(0, 3);
      if (!pc.length) return APP.toast("مفيش قطع في المخزن للمعاينة", "r");
      APP.printLabels(pc, null, true);
    });
    on("br-new", function () { branchModal(null); });
    on("us-new", function () { userModal(null); });
    on("cat-new", function () { catModal(null); });
    on("bk-out", function () {
      var blob = new Blob([JSON.stringify(APP.db, null, 1)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "نسخة-" + APP.db.settings.storeName.replace(/\s+/g, "-") + "-" + H.dayKey(H.nowISO()) + ".json";
      document.body.appendChild(a); a.click(); a.remove();
      APP.toast("تم تنزيل النسخة");
    });
    on("bk-in", function () { view.querySelector("#bk-file").click(); });
    var file = view.querySelector("#bk-file");
    if (file) file.onchange = function () {
      var f = file.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var db = JSON.parse(rd.result);
          if (!db || !db.settings) throw new Error("ملف غير صالح");
          APP.db = db; localStorage.setItem("ragab_pos_v1", JSON.stringify(db));
          APP.toast("تم استرجاع النسخة"); setTimeout(function () { location.reload(); }, 600);
        } catch (e) { APP.toast("الملف مش نسخة صحيحة", "r"); }
      };
      rd.readAsText(f);
    };
    on("demo-add", function () { APP.seedDemo(); APP.toast("تمت إضافة بيانات تجريبية"); APP.render(); });
    on("wipe", function () {
      APP.modal({
        title: "مسح كل البيانات",
        body: '<p style="font-size:13px">هيتم مسح كل المنتجات والباركودات والفواتير والصيانة والحسابات. الحسابات (المستخدمين) هتفضل. الأفضل تنزّل نسخة احتياطية الأول.</p>',
        foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-danger" id="w-yes">مسح نهائي</button>',
        onMount: function (el, close) {
          el.querySelector("#w-yes").onclick = function () {
            ["products", "pieces", "sales", "maint", "entries"].forEach(function (k) { APP.db[k] = []; });
            APP.db.seq = { sale: 0, maint: 0, piece: 0 };
            localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
            close(); APP.toast("تم المسح"); APP.render();
          };
        }
      });
    });
    view.addEventListener("click", function (e) {
      var be = e.target.closest("[data-br-edit]"); if (be) return branchModal(be.dataset.brEdit);
      var ue = e.target.closest("[data-us-edit]"); if (ue) return userModal(ue.dataset.usEdit);
      var ce = e.target.closest("[data-cat-edit]"); if (ce) return catModal(ce.dataset.catEdit);
    });
  };

  function fakeSale() {
    return { no: 1, ts: H.nowISO(), branchId: APP.db.branches[0].id, userId: APP.user.id, subtotal: 320, discount: 20, total: 300, method: "cash", wallet: "", lines: [{ name: "شاحن سامسونج 25 وات أصلي", price: 320, qty: 1, cost: 210 }] };
  }
})();
