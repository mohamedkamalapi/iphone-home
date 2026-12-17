/* ============ الاستلامات: بضاعة داخلة + باركوداتها ============ */
(function () {
  "use strict";
  var H = APP.helpers;
  var esc = H.esc, money0 = H.money0, num = H.num;

  function supById(id) { return (APP.db.suppliers || []).filter(function (s) { return s.id === id; })[0]; }
  function supName(r) { var s = supById(r.supplierId); return s ? s.name : (r.supplierName || "بدون مورد"); }
  function codesOf(r) { return (r.lines || []).reduce(function (a, l) { return a.concat(l.codes || []); }, []); }
  function piecesOf(codes) {
    return codes.map(function (c) { return APP.db.pieces.filter(function (p) { return p.code === c; })[0]; }).filter(Boolean);
  }
  function recTotal(r) { return (r.lines || []).reduce(function (a, l) { return a + (l.cost || 0) * (l.qty || 0); }, 0); }
  function recPieces(r) { return (r.lines || []).reduce(function (a, l) { return a + (l.qty || 0); }, 0); }
  function save() { localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db)); }

  window.ViewReceipts = function () {
    var all = H.branchScope(APP.db.receipts).slice().sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
    var piecesTotal = all.reduce(function (a, r) { return a + recPieces(r); }, 0);
    var costTotal = all.reduce(function (a, r) { return a + recTotal(r); }, 0);

    return '<div class="page-head"><div class="lead"><h1>الاستلامات</h1><div class="sub">' + all.length + " استلام · " + piecesTotal + " قطعة · " + esc(H.branchLabel()) + "</div></div>" +
      '<div class="head-actions"><button class="btn" id="rc-print-list">' + APP.icon("print") + " طباعة الكشف</button>" +
      '<button class="btn btn-primary" id="rc-new">' + APP.icon("plus") + " استلام بضاعة</button></div></div>" +

      '<div class="stats">' +
        '<div class="stat b"><div class="s-top"><span class="s-lb">عدد الاستلامات</span><span class="s-ic">' + APP.icon("down") + '</span></div><div class="s-val num">' + all.length + '</div><div class="s-sub">بضاعة دخلت المخزن</div></div>' +
        '<div class="stat g"><div class="s-top"><span class="s-lb">قطع دخلت</span><span class="s-ic">' + APP.icon("box") + '</span></div><div class="s-val num">' + piecesTotal + '</div><div class="s-sub">كل قطعة ليها باركود</div></div>' +
        '<div class="stat y"><div class="s-top"><span class="s-lb">تكلفة البضاعة</span><span class="s-ic">' + APP.icon("cash") + '</span></div><div class="s-val num">' + money0(costTotal) + '</div><div class="s-sub">إجمالي المشتريات</div></div>' +
      "</div>" +

      '<div class="card"><div class="card-head"><h2>' + APP.icon("down") + ' سجل الاستلامات</h2></div>' +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>الاستلام</th><th>التاريخ</th><th>المورد</th><th>القطع</th><th class="r">التكلفة</th><th>الباركودات</th></tr></thead><tbody>' +
      (all.length ? all.map(function (r) {
        var n = codesOf(r).length;
        return "<tr>" +
          '<td style="font-weight:800;white-space:nowrap">استلام ' + esc(r.no) + "</td>" +
          '<td class="num" style="white-space:nowrap">' + esc(H.fmtDate(r.ts)) + "</td>" +
          "<td>" + esc(supName(r)) + "</td>" +
          '<td class="num">' + recPieces(r) + "</td>" +
          '<td class="r num" style="font-weight:800">' + money0(recTotal(r)) + "</td>" +
          '<td><div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<button class="btn btn-sm" data-lbl="' + esc(r.id) + '">' + APP.icon("barcode") + " طباعة (" + n + ")</button>" +
            '<button class="btn btn-sm" data-csv="' + esc(r.id) + '">' + APP.icon("excel") + " تحميل</button>" +
          "</div></td></tr>";
      }).join("") : '<tr><td colspan="6"><div class="empty"><div class="e-ic">' + APP.icon("down") + "</div>مفيش استلامات لسه — اضغط «استلام بضاعة»</div></td></tr>") +
      "</tbody></table></div></div>";
  };

  /* ---------- new receipt ---------- */
  function lineRow() {
    var prods = APP.db.products.filter(function (p) { return p.active !== false; });
    return '<div class="rline" style="display:grid;grid-template-columns:1fr 78px 92px 34px;gap:8px;align-items:center;margin-bottom:8px">' +
      '<select class="select" data-p>' + prods.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + "</option>"; }).join("") + "</select>" +
      '<input class="input num" data-q inputmode="numeric" value="1" aria-label="الكمية">' +
      '<input class="input num" data-c inputmode="decimal" placeholder="التكلفة" aria-label="التكلفة">' +
      '<button class="btn btn-sm" data-del style="padding:8px 6px">' + APP.icon("x") + "</button></div>";
  }

  function receiptModal() {
    var sups = APP.db.suppliers || [];
    var m = APP.modal({
      wide: true,
      title: "استلام بضاعة جديدة",
      body:
        '<div class="form-grid">' +
          '<div class="field"><label>المورد</label><select class="select" id="rc-sup"><option value="">بدون مورد</option>' +
            sups.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.name) + "</option>"; }).join("") + "</select></div>" +
          '<div class="field"><label>أو اكتب اسم مورد جديد</label><input class="input" id="rc-supname" placeholder="اسم المورد"></div>' +
        "</div>" +
        '<div style="margin:14px 0 6px;font-size:12.5px;font-weight:800">الأصناف الداخلة</div>' +
        '<div id="rc-lines">' + lineRow() + lineRow() + "</div>" +
        '<button class="btn btn-sm" id="rc-add">' + APP.icon("plus") + " سطر جديد</button>" +
        '<div class="hint">كل قطعة بتاخد باركود فريد بسعرها، والاستلام بيتسجل بالباركودات دي عشان تقدر تطبعها أو تحمّلها في أي وقت.</div>',
      foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-primary" id="rc-save">حفظ الاستلام وتوليد الباركودات</button>'
    });
    var box = m.el.querySelector("#rc-lines");
    m.el.querySelector("#rc-add").onclick = function () { box.insertAdjacentHTML("beforeend", lineRow()); };
    box.addEventListener("click", function (e) {
      var d = e.target.closest("[data-del]");
      if (d && box.querySelectorAll(".rline").length > 1) d.closest(".rline").remove();
    });
    m.el.querySelector("#rc-save").onclick = function () {
      var lines = [];
      var rows = box.querySelectorAll(".rline");
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var pid = r.querySelector("[data-p]").value;
        var qty = Math.max(0, Math.round(num(r.querySelector("[data-q]").value)));
        var cost = num(r.querySelector("[data-c]").value);
        if (!pid || qty <= 0) continue;
        var p = H.prodById(pid);
        if (!p) continue;
        if (!cost) cost = p.cost || 0;
        var codes = [];
        for (var k = 0; k < qty; k++) {
          var pc = { id: H.uid("pc"), code: H.nextPieceCode(), productId: p.id, price: p.price, branchId: APP.branch === "all" ? APP.db.branches[0].id : APP.branch, status: "in", createdAt: H.nowISO() };
          APP.db.pieces.push(pc);
          codes.push(pc.code);
        }
        if (cost !== p.cost) p.cost = cost;
        lines.push({ productId: p.id, name: p.name, qty: qty, cost: cost, codes: codes });
      }
      if (!lines.length) return APP.toast("اختار صنف وكمية", "r");
      var supId = m.el.querySelector("#rc-sup").value;
      var newName = m.el.querySelector("#rc-supname").value.trim();
      if (!supId && newName) {
        var s = { id: H.uid("sup"), name: newName, phone: "", company: "", note: "", createdAt: H.nowISO() };
        APP.db.suppliers.push(s);
        supId = s.id;
      }
      var no = H.nextNo("receipt");
      var total = lines.reduce(function (a, l) { return a + l.cost * l.qty; }, 0);
      var rec = { id: H.uid("rc"), no: no, ts: H.nowISO(), supplierId: supId, supplierName: "", branchId: APP.branch === "all" ? APP.db.branches[0].id : APP.branch, lines: lines, total: total, userId: APP.user.id };
      APP.db.receipts.push(rec);
      APP.db.entries.push({ id: H.uid("e"), ts: rec.ts, branchId: rec.branchId, type: "out", cat: "صادر", amount: total, note: "استلام " + no + " · " + supName(rec), ref: rec.id, userId: APP.user.id });
      save();
      m.close();
      APP.toast("تم حفظ استلام " + no + " · " + lines.reduce(function (a, l) { return a + l.qty; }, 0) + " باركود");
      APP.renderRoute();
      APP.labelModal(null, piecesOf(codesOf(rec)));
    };
  }
  APP.receiptModal = receiptModal;

  function csvFor(rec) {
    var rows = [["الباركود", "الصنف", "السعر", "التكلفة", "تاريخ الاستلام", "المورد"]];
    (rec.lines || []).forEach(function (l) {
      (l.codes || []).forEach(function (c) {
        var p = H.prodById(l.productId) || {};
        rows.push([c, l.name, p.price || "", l.cost || "", H.fmtDate(rec.ts), supName(rec)]);
      });
    });
    APP.downloadCSV("barcodes-receipt-" + rec.no + ".csv", rows);
  }

  window.afterRender.receipts = function (view) {
    var nb = view.querySelector("#rc-new"); if (nb) nb.onclick = receiptModal;
    var pl = view.querySelector("#rc-print-list");
    if (pl) pl.onclick = function () {
      var all = H.branchScope(APP.db.receipts).slice().sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
      APP.printTable("كشف الاستلامات", H.branchLabel() + " · " + all.length + " استلام",
        ["الاستلام", "التاريخ", "المورد", "القطع", "التكلفة"],
        all.map(function (r) { return [r.no, H.fmtDate(r.ts), supName(r), recPieces(r), money0(recTotal(r))]; }));
    };
    view.addEventListener("click", function (e) {
      var l = e.target.closest("[data-lbl]");
      if (l) {
        var rec = APP.db.receipts.filter(function (r) { return r.id === l.dataset.lbl; })[0];
        if (rec) APP.labelModal(null, piecesOf(codesOf(rec)));
        return;
      }
      var c = e.target.closest("[data-csv]");
      if (c) {
        var r2 = APP.db.receipts.filter(function (r) { return r.id === c.dataset.csv; })[0];
        if (r2) csvFor(r2);
      }
    });
  };
})();
