/* ============ الصيانة ============ */
(function () {
  "use strict";
  var H = APP.helpers;
  var esc = H.esc, money = H.money, money0 = H.money0, num = H.num;
  var MV = { tab: "pending" };
  APP.MV = MV;

  function card(t) {
    return '<div class="mcard">' +
      '<div class="m-top"><div><div class="m-dev">' + esc(t.brand) + " " + esc(t.model) + (t.color ? ' <span style="color:var(--faint);font-weight:400">· ' + esc(t.color) + "</span>" : "") + "</div>" +
        '<div class="m-cust">' + APP.icon("user", "") + " " + esc(t.customer) + " · <span class='num'>" + esc(t.phone) + "</span></div></div>" +
        '<span class="chip" style="color:' + (t.status === "pending" ? "var(--ink)" : "var(--faint)") + '"><i class="dot" style="background:' + (t.status === "pending" ? "var(--ink)" : "var(--faint)") + '"></i>' + (t.status === "pending" ? "في انتظار" : "تم التسليم") + "</span></div>" +
      '<div class="m-issue">' + esc(t.issue || "بدون وصف") + "</div>" +
      '<div class="m-foot"><div><div class="m-pr num">' + money0(t.price) + '</div><div class="m-id">#' + t.no + " · " + fmtDTShort(t.ts) + "</div></div>" +
        '<div style="display:flex;gap:6px">' +
          (t.status === "pending" ? '<button class="btn btn-sm btn-green" data-deliver="' + esc(t.id) + '">' + APP.icon("check") + " تسليم</button>" : "") +
          '<button class="btn btn-sm btn-ghost" data-mprint="' + esc(t.id) + '">' + APP.icon("print") + "</button>" +
          '<button class="btn btn-sm btn-ghost" data-medit="' + esc(t.id) + '">' + APP.icon("edit") + "</button>" +
        "</div></div></div>";
  }
  function fmtDTShort(iso) { return H.fmtDate(iso); }

  window.ViewMaint = function () {
    var all = H.branchScope(APP.db.maint).slice().sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
    var pend = all.filter(function (t) { return t.status === "pending"; });
    var done = all.filter(function (t) { return t.status === "delivered"; });
    var list = MV.tab === "pending" ? pend : MV.tab === "done" ? done : all;
    var todayIn = pend.filter(function (t) { return H.isToday(t.ts); }).length;
    return '<div class="page-head"><div class="lead"><h1>الصيانة</h1><div class="sub">' + pend.length + " جهاز على الكونتر · " + todayIn + " دخلوا النهاردة · " + done.length + " تم تسليمهم</div></div>" +
      '<div class="head-actions"><button class="btn btn-primary" id="mnt-new">' + APP.icon("plus") + " جهاز جديد</button></div></div>" +
      '<div class="tabs"><button data-tab="pending" class="' + (MV.tab === "pending" ? "on" : "") + '">على الكونتر (' + pend.length + ')</button>' +
        '<button data-tab="done" class="' + (MV.tab === "done" ? "on" : "") + '">تم التسليم (' + done.length + ')</button>' +
        '<button data-tab="all" class="' + (MV.tab === "all" ? "on" : "") + '">الكل (' + all.length + ')</button></div>' +
      '<div class="mcards">' + (list.length ? list.map(card).join("") :
        '<div class="card" style="grid-column:1/-1"><div class="empty"><div class="e-ic">' + APP.icon("wrench") + "</div>" + (MV.tab === "pending" ? "مفيش أجهزة على الكونتر" : "مفيش حاجة هنا") + "</div></div>") + "</div>";
  };

  function maintModal(id) {
    var t = id ? APP.db.maint.find(function (x) { return x.id === id; }) : null;
    var isNew = !t;
    t = t || { customer: "", phone: "", brand: "", model: "", color: "", issue: "", price: "", note: "", status: "pending" };
    var m = APP.modal({
      title: isNew ? "استلام جهاز للصيانة" : "تعديل بيانات الصيانة",
      body: '<div class="form-grid">' +
        '<div class="field"><label>اسم العميل</label><input class="input" id="m-cust" value="' + esc(t.customer) + '" placeholder="اسم العميل"></div>' +
        '<div class="field"><label>رقم الموبايل</label><input class="input num" id="m-phone" inputmode="tel" value="' + esc(t.phone) + '" placeholder="01xxxxxxxxx"></div>' +
        '<div class="field"><label>الماركة</label><input class="input" id="m-brand" value="' + esc(t.brand) + '" placeholder="Samsung / iPhone / Redmi"></div>' +
        '<div class="field"><label>الموديل</label><input class="input" id="m-model" value="' + esc(t.model) + '" placeholder="A54 / 11 / Note 12"></div>' +
        '<div class="field"><label>اللون</label><input class="input" id="m-color" value="' + esc(t.color) + '" placeholder="أسود"></div>' +
        '<div class="field"><label>سعر التصليح المبدئي</label><input class="input num" id="m-price" inputmode="decimal" value="' + esc(t.price) + '"></div>' +
        '<div class="field full"><label>العيب / الملاحظات</label><textarea class="input" id="m-issue" rows="2" placeholder="شاشة مكسورة، مش بيشحن…">' + esc(t.issue) + "</textarea></div>" +
        (isNew ? "" : '<div class="field full"><label>الحالة</label><select class="select" id="m-status"><option value="pending"' + (t.status === "pending" ? " selected" : "") + ">في انتظار</option><option value=\"delivered\"" + (t.status === "delivered" ? " selected" : "") + ">تم التسليم</option></select></div>") +
      "</div>",
      foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-primary" id="m-save">حفظ</button>'
    });
    m.el.querySelector("#m-save").onclick = function () {
      var g = function (k) { return m.el.querySelector("#" + k).value.trim(); };
      if (!g("m-cust")) return APP.toast("اكتب اسم العميل", "r");
      if (!g("m-phone")) return APP.toast("اكتب رقم الموبايل", "r");
      var obj = isNew ? { id: H.uid("m"), no: H.nextNo("maint"), ts: H.nowISO(), branchId: APP.branch === "all" ? APP.db.branches[0].id : APP.branch, userId: APP.user.id, status: "pending", deliveredAt: null } : t;
      obj.customer = g("m-cust"); obj.phone = g("m-phone"); obj.brand = g("m-brand"); obj.model = g("m-model");
      obj.color = g("m-color"); obj.price = num(g("m-price")); obj.issue = g("m-issue");
      if (!isNew) {
        var st = m.el.querySelector("#m-status").value;
        if (st !== obj.status) setStatus(obj, st);
      }
      if (isNew) APP.db.maint.push(obj);
      localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
      m.close();
      APP.toast(isNew ? "تم تسجيل الجهاز #" + obj.no : "تم التعديل");
      APP.renderRoute();
      if (isNew) APP.printTicket(obj);
    };
  }
  APP.maintModal = maintModal;

  function setStatus(t, st) {
    t.status = st;
    if (st === "delivered") {
      t.deliveredAt = H.nowISO();
      APP.db.entries.push({ id: H.uid("e"), ts: t.deliveredAt, branchId: t.branchId, type: "in", cat: "صيانات", amount: t.price, note: "صيانة #" + t.no + " · " + t.brand + " " + t.model, ref: t.id, userId: APP.user.id });
    } else {
      t.deliveredAt = null;
      APP.db.entries = APP.db.entries.filter(function (e) { return e.ref !== t.id; });
    }
  }

  window.afterRender.maintenance = function (view) {
    view.querySelector("#mnt-new").onclick = function () { maintModal(null); };
    view.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-tab]");
      if (tab) { MV.tab = tab.dataset.tab; return APP.renderRoute(); }
      var ed = e.target.closest("[data-medit]");
      if (ed) return maintModal(ed.dataset.medit);
      var pr = e.target.closest("[data-mprint]");
      if (pr) { var t = APP.db.maint.find(function (x) { return x.id === pr.dataset.mprint; }); if (t) APP.printTicket(t); return; }
      var dv = e.target.closest("[data-deliver]");
      if (dv) {
        var t2 = APP.db.maint.find(function (x) { return x.id === dv.dataset.deliver; });
        if (!t2) return;
        APP.modal({
          title: "تسليم الجهاز #" + t2.no,
          body: '<p style="font-size:13px">' + H.L("هيتم تسليم ", "Delivering ") + "<b>" + esc(t2.brand + " " + t2.model) + "</b> " + H.L("للعميل ", "to ") + "<b>" + esc(t2.customer) + "</b>" + H.L("، ويتسجل ", ", and ") + money0(t2.price) + H.L(" في حساب الصيانات كإيراد.", " will be recorded as service income.") + "</p>",
          foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-green" id="dv-yes">تأكيد التسليم</button>',
          onMount: function (el, close) {
            el.querySelector("#dv-yes").onclick = function () {
              setStatus(t2, "delivered");
              localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
              close(); APP.toast("تم تسليم الجهاز وتسجيل " + money0(t2.price)); APP.renderRoute();
            };
          }
        });
      }
    });
  };
})();
