/* ============ الموردون والعملاء + طباعة الكشوف ============ */
(function () {
  "use strict";
  var H = APP.helpers;
  var esc = H.esc, money0 = H.money0;
  var SV = { tab: "sup" };
  APP.SV = SV;
  function save() { localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db)); }

  function recTotal(r) { return (r.lines || []).reduce(function (a, l) { return a + (l.cost || 0) * (l.qty || 0); }, 0); }
  function recPieces(r) { return (r.lines || []).reduce(function (a, l) { return a + (l.qty || 0); }, 0); }
  function supReceipts(id) { return APP.db.receipts.filter(function (r) { return r.supplierId === id; }); }

  /* customers derived from sales + maintenance */
  function customers() {
    var map = {};
    APP.db.sales.forEach(function (s) {
      var n = (s.customer || "").trim();
      if (!n) return;
      if (!map[n]) map[n] = { name: n, phone: "", invoices: 0, total: 0, last: "" };
      map[n].invoices++;
      map[n].total += s.total || 0;
      if (!map[n].last || s.ts > map[n].last) map[n].last = s.ts;
    });
    APP.db.maint.forEach(function (m) {
      var n = (m.customer || "").trim();
      if (!n) return;
      if (!map[n]) map[n] = { name: n, phone: m.phone || "", invoices: 0, total: 0, last: "" };
      if (!map[n].phone) map[n].phone = m.phone || "";
      if (!map[n].last || m.ts > map[n].last) map[n].last = m.ts;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.total - a.total; });
  }
  APP.customers = customers;

  function supTable() {
    var sups = APP.db.suppliers || [];
    return '<div class="card"><div class="card-head"><h2>' + APP.icon("truck") + " الموردون</h2>" +
      '<button class="btn btn-sm" id="sp-print">' + APP.icon("print") + " طباعة الكشف</button></div>" +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>المورد</th><th>الهاتف</th><th>النشاط</th><th>استلامات</th><th class="r">إجمالي المشتريات</th><th></th></tr></thead><tbody>' +
      (sups.length ? sups.map(function (s) {
        var rs = supReceipts(s.id);
        var tot = rs.reduce(function (a, r) { return a + recTotal(r); }, 0);
        return "<tr><td style=\"font-weight:800\">" + esc(s.name) + "</td>" +
          '<td class="num">' + esc(s.phone || "—") + "</td>" +
          "<td>" + esc(s.company || "—") + "</td>" +
          '<td class="num">' + rs.length + "</td>" +
          '<td class="r num" style="font-weight:800">' + money0(tot) + "</td>" +
          '<td><div style="display:flex;gap:6px">' +
            '<button class="btn btn-sm" data-sp-print="' + esc(s.id) + '">' + APP.icon("print") + "</button>" +
            '<button class="btn btn-sm" data-sp-edit="' + esc(s.id) + '">' + APP.icon("edit") + "</button>" +
            '<button class="btn btn-sm" data-sp-del="' + esc(s.id) + '">' + APP.icon("trash") + "</button>" +
          "</div></td></tr>";
      }).join("") : '<tr><td colspan="6"><div class="empty"><div class="e-ic">' + APP.icon("truck") + "</div>مفيش موردين — اضغط «مورد جديد»</div></td></tr>") +
      "</tbody></table></div></div>";
  }

  function custTable() {
    var cs = customers();
    return '<div class="card"><div class="card-head"><h2>' + APP.icon("user") + " العملاء</h2>" +
      '<button class="btn btn-sm" id="cs-print">' + APP.icon("print") + " طباعة الكشف</button></div>" +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>العميل</th><th>الهاتف</th><th>فواتير</th><th class="r">إجمالي الشراء</th><th>آخر تعامل</th><th></th></tr></thead><tbody>' +
      (cs.length ? cs.map(function (c) {
        return "<tr><td style=\"font-weight:800\">" + esc(c.name) + "</td>" +
          '<td class="num">' + esc(c.phone || "—") + "</td>" +
          '<td class="num">' + c.invoices + "</td>" +
          '<td class="r num" style="font-weight:800">' + money0(c.total) + "</td>" +
          '<td class="num" style="white-space:nowrap">' + esc(c.last ? H.fmtDate(c.last) : "—") + "</td>" +
          '<td><button class="btn btn-sm" data-cs-print="' + esc(c.name) + '">' + APP.icon("print") + "</button></td></tr>";
      }).join("") : '<tr><td colspan="6"><div class="empty"><div class="e-ic">' + APP.icon("user") + "</div>مفيش عملاء متسجلين — اكتب اسم العميل في الفاتورة</div></td></tr>") +
      "</tbody></table></div></div>";
  }

  window.ViewSuppliers = function () {
    var sups = APP.db.suppliers || [];
    var cs = customers();
    return '<div class="page-head"><div class="lead"><h1>الموردون والعملاء</h1><div class="sub">' + sups.length + " مورد · " + cs.length + " عميل · " + esc(H.branchLabel()) + "</div></div>" +
      '<div class="head-actions"><div class="seg b">' +
        '<button data-sv-tab="sup" class="' + (SV.tab === "sup" ? "on" : "") + '">الموردون</button>' +
        '<button data-sv-tab="cus" class="' + (SV.tab === "cus" ? "on" : "") + '">العملاء</button>' +
      '</div><button class="btn btn-primary" id="sp-new">' + APP.icon("plus") + " مورد جديد</button></div></div>" +
      (SV.tab === "sup" ? supTable() : custTable());
  };

  function supplierModal(id) {
    var s = (APP.db.suppliers || []).filter(function (x) { return x.id === id; })[0];
    var isNew = !s;
    var m = APP.modal({
      title: isNew ? "مورد جديد" : "تعديل المورد",
      body: '<div class="form-grid">' +
        '<div class="field full"><label>اسم المورد</label><input class="input" id="s-name" value="' + esc(s ? s.name : "") + '"></div>' +
        '<div class="field"><label>الهاتف</label><input class="input num" id="s-phone" inputmode="tel" value="' + esc(s ? s.phone || "" : "") + '"></div>' +
        '<div class="field"><label>النشاط / الشركة</label><input class="input" id="s-co" value="' + esc(s ? s.company || "" : "") + '"></div>' +
        '<div class="field full"><label>ملاحظات</label><input class="input" id="s-note" value="' + esc(s ? s.note || "" : "") + '"></div>' +
        "</div>",
      foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-primary" id="s-save">حفظ</button>'
    });
    m.el.querySelector("#s-save").onclick = function () {
      var name = m.el.querySelector("#s-name").value.trim();
      if (!name) return APP.toast("اكتب اسم المورد", "r");
      var obj = s || { id: H.uid("sup"), createdAt: H.nowISO() };
      obj.name = name;
      obj.phone = m.el.querySelector("#s-phone").value.trim();
      obj.company = m.el.querySelector("#s-co").value.trim();
      obj.note = m.el.querySelector("#s-note").value.trim();
      if (isNew) APP.db.suppliers.push(obj);
      save(); m.close(); APP.toast("تم الحفظ"); APP.renderRoute();
    };
  }
  APP.supplierModal = supplierModal;

  function printSupList() {
    var sups = APP.db.suppliers || [];
    APP.printTable("كشف الموردين", H.branchLabel() + " · " + sups.length + " مورد",
      ["المورد", "الهاتف", "النشاط", "استلامات", "إجمالي المشتريات"],
      sups.map(function (s) {
        var rs = supReceipts(s.id);
        return [s.name, s.phone || "—", s.company || "—", rs.length, money0(rs.reduce(function (a, r) { return a + recTotal(r); }, 0))];
      }));
  }
  function printOneSup(id) {
    var s = (APP.db.suppliers || []).filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var rs = supReceipts(id).slice().sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
    APP.printTable("كشف مورد · " + s.name, (s.phone || "") + (s.company ? " · " + s.company : ""),
      ["الاستلام", "التاريخ", "القطع", "التكلفة"],
      rs.map(function (r) { return [r.no, H.fmtDate(r.ts), recPieces(r), money0(recTotal(r))]; }),
      "الإجمالي " + money0(rs.reduce(function (a, r) { return a + recTotal(r); }, 0)));
  }
  function printCustList() {
    var cs = customers();
    APP.printTable("كشف العملاء", H.branchLabel() + " · " + cs.length + " عميل",
      ["العميل", "الهاتف", "فواتير", "إجمالي الشراء", "آخر تعامل"],
      cs.map(function (c) { return [c.name, c.phone || "—", c.invoices, money0(c.total), c.last ? H.fmtDate(c.last) : "—"]; }));
  }
  function printOneCust(name) {
    var sales = APP.db.sales.filter(function (s) { return (s.customer || "").trim() === name; }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
    var maint = APP.db.maint.filter(function (m) { return (m.customer || "").trim() === name; });
    var rows = sales.map(function (s) { return ["فاتورة " + s.no, H.fmtDate(s.ts), s.lines.length + " صنف", money0(s.total)]; })
      .concat(maint.map(function (m) { return ["صيانة " + m.no, H.fmtDate(m.ts), m.brand + " " + m.model, money0(m.price)]; }));
    var tot = sales.reduce(function (a, s) { return a + s.total; }, 0) + maint.reduce(function (a, m) { return a + m.price; }, 0);
    APP.printTable("كشف عميل · " + name, (maint[0] && maint[0].phone) || "", ["المستند", "التاريخ", "التفاصيل", "المبلغ"], rows, "الإجمالي " + money0(tot));
  }

  window.afterRender.suppliers = function (view) {
    var nw = view.querySelector("#sp-new"); if (nw) nw.onclick = function () { supplierModal(null); };
    var pl = view.querySelector("#sp-print"); if (pl) pl.onclick = printSupList;
    var cl = view.querySelector("#cs-print"); if (cl) cl.onclick = printCustList;
    view.addEventListener("click", function (e) {
      var t = e.target.closest("[data-sv-tab]");
      if (t) { SV.tab = t.dataset.svTab; APP.renderRoute(); return; }
      var ed = e.target.closest("[data-sp-edit]"); if (ed) return supplierModal(ed.dataset.spEdit);
      var dl = e.target.closest("[data-sp-del]");
      if (dl) {
        var s = APP.db.suppliers.filter(function (x) { return x.id === dl.dataset.spDel; })[0];
        if (!s) return;
        APP.modal({
          title: "حذف المورد",
          body: '<p style="font-size:13px;color:var(--muted)">هتحذف «' + esc(s.name) + '»؟ الاستلامات القديمة هتفضل زي ما هي.</p>',
          foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-danger" id="sp-del-yes">حذف</button>',
          onMount: function (el, close) {
            el.querySelector("#sp-del-yes").onclick = function () {
              APP.db.suppliers = APP.db.suppliers.filter(function (x) { return x.id !== s.id; });
              save(); close(); APP.renderRoute();
            };
          }
        });
        return;
      }
      var sp = e.target.closest("[data-sp-print]"); if (sp) return printOneSup(sp.dataset.spPrint);
      var cp = e.target.closest("[data-cs-print]"); if (cp) return printOneCust(cp.dataset.csPrint);
    });
  };
})();
