/* ============ الطباعة: ريسيت · ملصقات باركود · إيصال صيانة · تقرير ============ */
(function () {
  "use strict";
  var H = APP.helpers;
  var esc = H.esc, money = H.money, money0 = H.money0;

  function root() { return document.getElementById("print-root"); }

  function doPrint(html) {
    var r = root();
    r.innerHTML = APP.trHTML(html);
    r.style.display = "block";
    var done = false;
    function cleanup() { if (done) return; done = true; r.style.display = "none"; r.innerHTML = ""; }
    window.onafterprint = cleanup;
    try { window.print(); } catch (e) {}
    setTimeout(cleanup, 1500);
  }

  /* ---------- barcode label sheet ---------- */
  function labelsHTML(pieces) {
    var cols = APP.db.settings.labelCols || 3;
    var showPrice = APP.db.settings.showPriceOnLabel !== false;
    var s = APP.db.settings;
    var items = pieces.map(function (pc) {
      var p = H.prodById(pc.productId) || { name: "صنف" };
      return '<div class="label">' +
        '<div class="lb-nm">' + esc(p.name) + "</div>" +
        '<div class="lb-bc">' + window.Barcode.toSvg(pc.code, { height: 90 }) + "</div>" +
        '<div class="lb-cd num">' + esc(pc.code) + "</div>" +
        (showPrice ? '<div class="lb-pr num">' + money0(pc.price) + "</div>" : "") +
        "</div>";
    }).join("");
    return '<div class="sheet">' +
      '<div class="sheet-head"><span>' + esc(APP.tr(s.storeName)) + " · " + H.L("ملصقات باركود", "barcode labels") + "</span><span>" + pieces.length + " " + H.L("ملصق", "labels") + " · " + H.fmtDate(H.nowISO()) + "</span></div>" +
      '<div class="sheet-grid" style="grid-template-columns:repeat(' + cols + ',1fr)">' + items + "</div></div>";
  }
  APP.labelsHTML = labelsHTML;

  APP.printLabels = function (pieces, product, previewOnly) {
    var html = '<style>@page{size:A4;margin:0}</style>' + labelsHTML(pieces);
    if (previewOnly) {
      APP.modal({
        wide: true, title: "معاينة الملصقات",
        body: '<div style="background:var(--soft);border-radius:14px;padding:10px;max-height:60vh;overflow:auto"><div style="background:#fff;border-radius:10px;box-shadow:var(--shadow-sm)">' + labelsHTML(pieces) + "</div></div>",
        foot: '<button class="btn" data-close>إغلاق</button><div class="spacer"></div><button class="btn btn-primary" id="pl">' + APP.icon("print") + " طباعة</button>",
        onMount: function (el, close) { el.querySelector("#pl").onclick = function () { close(); doPrint(html); }; }
      });
      return;
    }
    doPrint(html);
  };

  /* ---------- generic A4 table (lists / statements) ---------- */
  APP.printTable = function (title, sub, head, rows, footNote) {
    var style = '<style>@page{size:A4;margin:12mm}body{font-family:Almarai,sans-serif;color:#0A0A0B;margin:0}' +
      '.pt{padding:0}.pt h1{font-size:17px;margin:0 0 3px;font-weight:800}.pt .sub{font-size:11px;color:#6B7280;margin-bottom:12px}' +
      '.pt table{width:100%;border-collapse:collapse;font-size:11px}.pt th{text-align:start;border-bottom:1px solid #D1D5DB;padding:7px 5px;font-size:10px;color:#6B7280;font-weight:700}' +
      '.pt td{border-bottom:1px solid #EEF0F3;padding:7px 5px}.pt td.n{font-variant-numeric:tabular-nums;font-weight:700}' +
      '.pt tfoot td{border-top:1px solid #D1D5DB;border-bottom:0;font-weight:800;padding-top:9px}' +
      '.pt .ft{margin-top:16px;font-size:10px;color:#9CA3AF;display:flex;justify-content:space-between}</style>';
    var html = style + '<div class="pt"><h1>' + esc(title) + '</h1><div class="sub">' + esc(sub || "") + '</div>' +
      '<table><thead><tr>' + head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return '<td class="' + (i === r.length - 1 ? "n" : "") + '">' + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") +
      "</tbody></table>" +
      '<div class="ft"><span>' + esc(APP.db.settings.storeName) + (footNote ? " · " + esc(footNote) : "") + "</span><span>" + H.fmtDate(H.nowISO()) + "</span></div></div>";
    doPrint(html);
  };

  /* ---------- receipt ---------- */
  function receiptHTML(sale) {
    var s = APP.db.settings;
    var br = H.branchById(sale.branchId) || {};
    var u = APP.db.users.find(function (x) { return x.id === sale.userId; });
    var lines = sale.lines.map(function (l) {
      return '<div class="r-it"><div class="n">' + esc(l.name) + "</div>" +
        '<div class="d"><span>' + (l.qty || 1) + " × " + money0(l.price) + "</span><span>" + money0(l.price * (l.qty || 1)) + "</span></div></div>";
    }).join("");
    return '<div class="receipt">' +
      '<div class="r-name">' + esc(APP.tr(s.storeName)) + "</div>" +
      '<div class="r-sub">' + esc(APP.tr(s.tagline)) + (br.name ? " · " + esc(APP.tr(br.name)) : "") + (s.phone ? "<br>" + esc(s.phone) : "") + (s.address ? "<br>" + esc(s.address) : "") + "</div>" +
      '<div class="r-sep"></div>' +
      '<div class="r-row"><span>فاتورة #' + sale.no + "</span><span>" + esc(H.fmtDate(sale.ts)) + "</span></div>" +
      '<div class="r-row"><span>' + esc(H.fmtTime(sale.ts)) + "</span><span>" + (s.showNameOnReceipt && u ? esc(u.name) : "") + "</span></div>" +
      '<div class="r-sep"></div>' +
      lines +
      '<div class="r-sep"></div>' +
      '<div class="r-row"><span>الإجمالي</span><span>' + money0(sale.subtotal) + "</span></div>" +
      (sale.discount ? '<div class="r-row"><span>خصم</span><span>− ' + money0(sale.discount) + "</span></div>" : "") +
      '<div class="r-tot"><span>المطلوب</span><span>' + money0(sale.total) + "</span></div>" +
      '<div class="r-row"><span>طريقة الدفع</span><span>' + (sale.method === "wallet" ? esc(sale.wallet || "محفظة") : "كاش") + "</span></div>" +
      '<div class="r-sep"></div>' +
      '<div class="r-foot">' + esc(s.footer || "") + "</div>" +
      '<div class="r-bc">' + window.Barcode.toSvg("INV" + sale.no + "-" + H.dayKey(sale.ts).replace(/-/g, ""), { height: 90 }) +
      '<div class="d num">INV-' + sale.no + "</div></div>" +
      "</div>";
  }
  APP.receiptHTML = receiptHTML;

  APP.printReceipt = function (sale, previewOnly) {
    if (!sale) return;
    var w = APP.db.settings.receiptWidth === "58" ? "58mm" : "72mm";
    var html = '<style>@page{size:' + w + ' auto;margin:0} .receipt{width:' + w + "}</style>" + receiptHTML(sale);
    if (previewOnly) {
      APP.modal({
        title: "معاينة الريسيت",
        body: '<div style="background:var(--soft);border-radius:14px;padding:14px;display:flex;justify-content:center"><div style="background:#fff;padding:8px;border-radius:8px;box-shadow:var(--shadow-sm)">' + receiptHTML(sale) + "</div></div>",
        foot: '<button class="btn" data-close>إغلاق</button><div class="spacer"></div><button class="btn btn-primary" id="rp">' + APP.icon("print") + " طباعة</button>",
        onMount: function (el, close) { el.querySelector("#rp").onclick = function () { close(); doPrint(html); }; }
      });
      return;
    }
    doPrint(html);
  };

  /* ---------- maintenance ticket ---------- */
  APP.printTicket = function (t) {
    var s = APP.db.settings;
    var br = H.branchById(t.branchId) || {};
    var html = '<style>@page{size:72mm auto;margin:0}</style><div class="receipt">' +
      '<div class="r-name">' + esc(APP.tr(s.storeName)) + "</div>" +
      '<div class="r-sub">' + H.L("إيصال استلام جهاز للصيانة", "Device service receipt") + (br.name ? " · " + esc(APP.tr(br.name)) : "") + (s.phone ? "<br>" + esc(s.phone) : "") + "</div>" +
      '<div class="r-sep"></div>' +
      '<div class="r-row"><span>إيصال #' + t.no + "</span><span>" + esc(H.fmtDate(t.ts)) + "</span></div>" +
      '<div class="r-sep"></div>' +
      '<div class="r-row"><span>العميل</span><span>' + esc(t.customer) + "</span></div>" +
      '<div class="r-row"><span>الموبايل</span><span class="num">' + esc(t.phone) + "</span></div>" +
      '<div class="r-row"><span>الجهاز</span><span>' + esc(t.brand + " " + t.model) + "</span></div>" +
      (t.color ? '<div class="r-row"><span>اللون</span><span>' + esc(t.color) + "</span></div>" : "") +
      '<div class="r-it" style="margin-top:2mm"><div class="n">العيب: ' + esc(t.issue || "—") + "</div></div>" +
      '<div class="r-sep"></div>' +
      '<div class="r-tot"><span>سعر التصليح المبدئي</span><span>' + money0(t.price) + "</span></div>" +
      '<div class="r-foot">الاستلام بموجب الإيصال ده · المدة حسب توافر قطعة الغيار</div>' +
      "</div>";
    doPrint(html);
  };

  /* ---------- report ---------- */
  APP.printReport = function (r) {
    var s = APP.db.settings;
    var rows = r.sales.slice().sort(function (a, b) { return a.ts > b.ts ? 1 : -1; }).map(function (x) {
      return "<tr><td>" + x.no + "</td><td>" + esc(H.fmtDate(x.ts)) + " " + esc(H.fmtTime(x.ts)) + "</td><td>" + esc(x.lines.map(function (l) { return l.name; }).join(" · ")) + "</td><td>" + (x.method === "wallet" ? esc(x.wallet || "محفظة") : "كاش") + '</td><td class="n">' + money0(x.total) + "</td></tr>";
    }).join("");
    var top = r.top.slice(0, 12).map(function (t) {
      return "<tr><td>" + esc(t.name) + '</td><td class="n">' + t.qty + '</td><td class="n">' + money0(t.rev) + '</td><td class="n">' + money0(t.rev - t.cost) + "</td></tr>";
    }).join("");
    var html = '<style>@page{size:A4;margin:12mm}' +
      "body{font-family:'Almarai',sans-serif;color:#0B1220}" +
      ".rp{width:100%}.rp h1{font-size:19px;margin:0 0 2px}.rp .sub{font-size:11px;color:#5A6880;margin-bottom:12px}" +
      ".rp .k{display:flex;gap:8px;margin:12px 0}" +
      ".rp .k div{flex:1;border:1px solid #DDE3EC;border-radius:8px;padding:8px 10px}" +
      ".rp .k .lb{font-size:10px;color:#5A6880}.rp .k .v{font-size:15px;font-weight:800}" +
      ".rp h2{font-size:12.5px;margin:14px 0 6px}" +
      ".rp table{width:100%;border-collapse:collapse;font-size:10px}" +
      ".rp th{text-align:right;background:#F3F6FB;padding:5px 7px;border-bottom:1px solid #DDE3EC;font-size:9.5px}" +
      ".rp td{padding:5px 7px;border-bottom:1px solid #EEF1F6}" +
      ".rp .n{font-variant-numeric:tabular-nums;text-align:left}" +
      ".rp .foot{margin-top:14px;font-size:9px;color:#8A97AB;display:flex;justify-content:space-between}" +
      "</style><div class='rp'>" +
      "<h1>" + esc(APP.tr(s.storeName)) + " — " + H.L("تقرير المبيعات", "Sales report") + "</h1>" +
      "<div class='sub'>" + esc(H.fmtDate(r.b.from.toISOString())) + " " + H.L("إلى", "to") + " " + esc(H.fmtDate(r.b.to.toISOString())) + " · " + esc(H.branchLabel()) + " · " + H.L("طُبع ", "printed ") + esc(H.fmtDT(H.nowISO())) + "</div>" +
      "<div class='k'>" +
        "<div><div class='lb'>إجمالي المبيعات</div><div class='v'>" + money0(r.revenue) + "</div></div>" +
        "<div><div class='lb'>ربح البضاعة</div><div class='v'>" + money0(r.profit) + "</div></div>" +
        "<div><div class='lb'>إيراد الصيانة</div><div class='v'>" + money0(r.maintIn) + "</div></div>" +
        "<div><div class='lb'>المصاريف</div><div class='v'>" + money0(r.exp) + "</div></div>" +
        "<div><div class='lb'>الصافي</div><div class='v'>" + money0(r.net) + "</div></div>" +
      "</div>" +
      "<h2>الفواتير (" + r.sales.length + ")</h2>" +
      "<table><thead><tr><th>#</th><th>التاريخ</th><th>الأصناف</th><th>الدفع</th><th class='n'>الإجمالي</th></tr></thead><tbody>" + (rows || "<tr><td colspan='5'>لا توجد فواتير</td></tr>") + "</tbody></table>" +
      "<h2>أعلى الأصناف</h2>" +
      "<table><thead><tr><th>الصنف</th><th class='n'>الكمية</th><th class='n'>الإيراد</th><th class='n'>الربح</th></tr></thead><tbody>" + (top || "<tr><td colspan='4'>لا توجد بيانات</td></tr>") + "</tbody></table>" +
      "<div class='foot'><span>" + esc(s.phone || "") + "</span><span>" + H.L("النسخة ", "Version ") + "v" + APP.VERSION + "</span></div>" +
      "</div>";
    doPrint(html);
  };
})();
