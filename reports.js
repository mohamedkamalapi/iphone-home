/* ============ التقارير ============ */
(function () {
  "use strict";
  var H = APP.helpers;
  var esc = H.esc, money = H.money, money0 = H.money0, num = H.num;

  var RV = { preset: "month", from: null, to: null };
  APP.RV = RV;

  function bounds() {
    var to = new Date(); to.setHours(23, 59, 59, 999);
    var from = new Date();
    if (RV.preset === "today") from = H.startOfDay(new Date());
    else if (RV.preset === "week") from = H.daysAgo(6);
    else if (RV.preset === "month") from = H.daysAgo(29);
    else if (RV.preset === "custom" && RV.from) { from = new Date(RV.from + "T00:00:00"); to = new Date((RV.to || RV.from) + "T23:59:59"); }
    else from = H.daysAgo(29);
    if (RV.preset !== "custom") from.setHours(0, 0, 0, 0);
    return { from: from, to: to };
  }
  APP.reportBounds = bounds;

  function collect() {
    var b = bounds();
    var inR = function (ts) { var d = new Date(ts); return d >= b.from && d <= b.to; };
    var sales = H.branchScope(APP.db.sales).filter(function (s) { return inR(s.ts); });
    var entries = H.branchScope(APP.db.entries).filter(function (e) { return inR(e.ts); });
    var maint = H.branchScope(APP.db.maint).filter(function (m) { return m.status === "delivered" && inR(m.deliveredAt || m.ts); });
    var revenue = H.sum(sales, function (s) { return s.total; });
    var cost = H.sum(sales, function (s) { return H.sum(s.lines, function (l) { return (l.cost || 0) * (l.qty || 1); }); });
    var maintIn = H.sum(maint, function (m) { return m.price; });
    var exp = H.sum(entries.filter(function (e) { return e.type === "out"; }), function (e) { return e.amount; });
    var disc = H.sum(sales, function (s) { return s.discount || 0; });
    var items = {};
    sales.forEach(function (s) {
      s.lines.forEach(function (l) {
        var k = l.productId || l.name;
        items[k] = items[k] || { name: l.name, qty: 0, rev: 0, cost: 0 };
        items[k].qty += l.qty || 1;
        items[k].rev += l.price * (l.qty || 1);
        items[k].cost += (l.cost || 0) * (l.qty || 1);
      });
    });
    var top = Object.keys(items).map(function (k) { return items[k]; }).sort(function (a, b) { return b.rev - a.rev; });
    var byCat = {};
    sales.forEach(function (s) {
      s.lines.forEach(function (l) {
        var p = H.prodById(l.productId);
        var cn = p ? H.catName(p.categoryId) : "أخرى";
        byCat[cn] = (byCat[cn] || 0) + l.price * (l.qty || 1);
      });
    });
    var byMethod = { cash: 0, wallet: 0 };
    sales.forEach(function (s) { byMethod[s.method === "wallet" ? "wallet" : "cash"] += s.total; });
    var daily = {};
    sales.forEach(function (s) { var k = H.dayKey(s.ts); daily[k] = daily[k] || { k: k, total: 0, count: 0 }; daily[k].total += s.total; daily[k].count++; });
    return {
      b: b, sales: sales, entries: entries, maint: maint, revenue: revenue, cost: cost, profit: revenue - cost,
      maintIn: maintIn, exp: exp, net: revenue + maintIn - exp, disc: disc, top: top, byCat: byCat, byMethod: byMethod,
      daily: Object.keys(daily).map(function (k) { return daily[k]; }).sort(function (a, b2) { return a.k < b2.k ? 1 : -1; })
    };
  }
  APP.reportData = collect;

  window.ViewReports = function () {
    var r = collect();
    var rangeLabel = H.fmtDate(r.b.from.toISOString()) + " — " + H.fmtDate(r.b.to.toISOString());
    var maxCat = Math.max.apply(null, [1].concat(Object.keys(r.byCat).map(function (k) { return r.byCat[k]; })));
    return '<div class="page-head"><div class="lead"><h1>التقارير</h1><div class="sub">' + esc(rangeLabel) + " · " + esc(H.branchLabel()) + '</div></div>' +
      '<div class="head-actions">' +
        '<div class="seg">' + [["today", "اليوم"], ["week", "٧ أيام"], ["month", "٣٠ يوم"], ["custom", "مخصص"]].map(function (p) {
          return '<button data-preset="' + p[0] + '" class="' + (RV.preset === p[0] ? "on" : "") + '">' + p[1] + "</button>";
        }).join("") + "</div>" +
        '<button class="btn" id="rep-csv">' + APP.icon("excel") + " تصدير Excel</button>" +
        '<button class="btn btn-primary" id="rep-print">' + APP.icon("print") + " طباعة</button>" +
      "</div></div>" +
      (RV.preset === "custom" ? '<div class="card" style="margin-bottom:14px"><div class="card-body" style="display:flex;gap:10px;align-items:end;flex-wrap:wrap">' +
        '<div class="field"><label>من</label><input class="input" type="date" id="rep-from" value="' + esc(RV.from || H.dayKey(r.b.from.toISOString())) + '"></div>' +
        '<div class="field"><label>إلى</label><input class="input" type="date" id="rep-to" value="' + esc(RV.to || H.dayKey(r.b.to.toISOString())) + '"></div>' +
        '<button class="btn btn-primary" id="rep-apply">تطبيق</button></div></div>' : "") +

      '<div class="stats">' +
        '<div class="stat b"><div class="s-top"><span class="s-lb">إجمالي المبيعات</span><span class="s-ic">' + APP.icon("cash") + '</span></div><div class="s-val num">' + money0(r.revenue) + "</div><div class=\"s-sub\">" + r.sales.length + " فاتورة</div></div>" +
        '<div class="stat g"><div class="s-top"><span class="s-lb">ربح البضاعة</span><span class="s-ic">' + APP.icon("chart") + '</span></div><div class="s-val num">' + money0(r.profit) + "</div><div class=\"s-sub\">خصم: " + money0(r.disc) + "</div></div>" +
        '<div class="stat v"><div class="s-top"><span class="s-lb">إيراد الصيانة</span><span class="s-ic">' + APP.icon("wrench") + '</span></div><div class="s-val num">' + money0(r.maintIn) + "</div><div class=\"s-sub\">" + r.maint.length + " جهاز تم تسليمه</div></div>" +
        '<div class="stat ' + (r.net >= 0 ? "t" : "r") + '"><div class="s-top"><span class="s-lb">الصافي بعد المصاريف</span><span class="s-ic">' + APP.icon("wallet") + '</span></div><div class="s-val num">' + money0(r.net) + "</div><div class=\"s-sub\">مصاريف: " + money0(r.exp) + "</div></div>" +
      "</div>" +

      '<div class="cols-2" style="margin-bottom:14px">' +
        '<div class="card"><div class="card-head"><h2>' + APP.icon("chart") + ' المبيعات بالفئة</h2></div><div class="card-body" style="display:flex;flex-direction:column;gap:10px">' +
          (Object.keys(r.byCat).length ? Object.keys(r.byCat).sort(function (a, b) { return r.byCat[b] - r.byCat[a]; }).map(function (k) {
            var pct = Math.round((r.byCat[k] / maxCat) * 100);
            return '<div><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px"><span>' + esc(k) + '</span><b class="num">' + money0(r.byCat[k]) + '</b></div><div class="bar"><i style="width:' + (pct || 2) + '%"></i></div></div>';
          }).join("") : '<div class="empty">مفيش مبيعات في الفترة دي</div>') +
        "</div></div>" +
        '<div class="card"><div class="card-head"><h2>' + APP.icon("cash") + ' طرق الدفع</h2></div><div class="card-body">' +
          '<div class="kv"><span>كاش</span><b class="num">' + money0(r.byMethod.cash) + "</b></div>" +
          '<div class="kv"><span>محفظة / تحويل</span><b class="num">' + money0(r.byMethod.wallet) + "</b></div>" +
          '<div class="kv"><span>عدد الأصناف المتباعة</span><b class="num">' + H.sum(r.sales, function (s) { return s.lines.length; }) + "</b></div>" +
          '<div class="kv"><span>متوسط الفاتورة</span><b class="num">' + money0(r.sales.length ? r.revenue / r.sales.length : 0) + "</b></div>" +
        "</div></div>" +
      "</div>" +

      '<div class="cols-2">' +
        '<div class="card"><div class="card-head"><h2>' + APP.icon("box") + ' أعلى الأصناف</h2></div><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>الصنف</th><th class="r">الكمية</th><th class="r">الإيراد</th><th class="r">الربح</th></tr></thead><tbody>' +
          (r.top.length ? r.top.slice(0, 10).map(function (t) {
            return "<tr><td>" + esc(t.name) + '</td><td class="r num">' + t.qty + '</td><td class="r num">' + money0(t.rev) + '</td><td class="r num" style="color:var(--green);font-weight:700">' + money0(t.rev - t.cost) + "</td></tr>";
          }).join("") : '<tr><td colspan="4"><div class="empty">مفيش بيانات</div></td></tr>') +
        "</tbody></table></div></div>" +
        '<div class="card"><div class="card-head"><h2>' + APP.icon("receipt") + ' ملخص يومي</h2></div><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>اليوم</th><th class="r">فواتير</th><th class="r">المبيعات</th></tr></thead><tbody>' +
          (r.daily.length ? r.daily.slice(0, 12).map(function (d) {
            return "<tr><td>" + esc(H.fmtDate(d.k + "T12:00:00")) + '</td><td class="r num">' + d.count + '</td><td class="r num" style="font-weight:800">' + money0(d.total) + "</td></tr>";
          }).join("") : '<tr><td colspan="3"><div class="empty">مفيش بيانات</div></td></tr>') +
        "</tbody></table></div></div>" +
      "</div>";
  };

  function csv() {
    var r = collect();
    var rows = [["النوع", "التاريخ", "البيان", "الكمية", "المبلغ", "الربح"]];
    r.sales.forEach(function (s) {
      s.lines.forEach(function (l) {
        rows.push(["فاتورة #" + s.no, H.fmtDate(s.ts), l.name, l.qty || 1, l.price * (l.qty || 1), (l.price - (l.cost || 0)) * (l.qty || 1)]);
      });
    });
    r.maint.forEach(function (m) { rows.push(["صيانة #" + m.no, H.fmtDate(m.deliveredAt || m.ts), m.brand + " " + m.model + " · " + m.customer, 1, m.price, m.price]); });
    r.entries.filter(function (e) { return e.type === "out"; }).forEach(function (e) { rows.push([e.cat, H.fmtDate(e.ts), e.note || "", 1, -e.amount, ""]); });
    rows.push([]);
    rows.push(["الإجمالي", "", "مبيعات", "", r.revenue, r.profit]);
    rows.push(["", "", "صيانة", "", r.maintIn, ""]);
    rows.push(["", "", "مصاريف", "", -r.exp, ""]);
    rows.push(["", "", "الصافي", "", r.net, ""]);
    var body = "\ufeff" + rows.map(function (r2) { return r2.map(function (c) { return '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
    var blob = new Blob([body], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "تقرير-" + H.dayKey(H.nowISO()) + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
    APP.toast("تم تصدير الملف — يفتح في Excel");
  }

  window.afterRender.reports = function (view) {
    view.querySelectorAll("[data-preset]").forEach(function (b) {
      b.onclick = function () {
        RV.preset = b.dataset.preset;
        if (RV.preset === "custom" && !RV.from) { RV.from = H.dayKey(H.daysAgo(6)); RV.to = H.dayKey(H.nowISO()); }
        APP.renderRoute();
      };
    });
    var apply = view.querySelector("#rep-apply");
    if (apply) apply.onclick = function () {
      RV.from = view.querySelector("#rep-from").value; RV.to = view.querySelector("#rep-to").value; APP.renderRoute();
    };
    view.querySelector("#rep-csv").onclick = csv;
    view.querySelector("#rep-print").onclick = function () { APP.printReport(collect()); };
  };
})();
