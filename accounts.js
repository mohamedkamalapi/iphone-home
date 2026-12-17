/* ============ الحسابات ============ */
(function () {
  "use strict";
  var H = APP.helpers;
  var esc = H.esc, money = H.money, money0 = H.money0, num = H.num;

  var CATS = [
    { name: "وارد", type: "in", hint: "مبيعات الكاشير (تتسجل أوتوماتيك)" },
    { name: "داخل", type: "in", hint: "مبالغ داخلة للدرج" },
    { name: "صيانات", type: "in", hint: "إيراد الصيانة (أوتوماتيك عند التسليم)" },
    { name: "صادر", type: "out", hint: "بضاعة ومشتريات ومصاريف" },
    { name: "إيجارات", type: "out", hint: "إيجار المحل" },
    { name: "مرتبات", type: "out", hint: "مرتبات الفريق" }
  ];
  APP.ACC_CATS = CATS;
  var AV = { tab: "all", range: 30, side: "in" };
  APP.AV = AV;

  function catMeta(name) { return CATS.filter(function (c) { return c.name === name; })[0] || { type: "in", hint: "" }; }

  function inRange(ts) { return new Date(ts) >= H.daysAgo(AV.range); }

  window.ViewAccounts = function () {
    var allAll = H.branchScope(APP.db.entries).filter(function (e) { return inRange(e.ts); });
    var ins = allAll.filter(function (e) { return e.type === "in"; });
    var outs = allAll.filter(function (e) { return e.type === "out"; });
    var side = AV.side === "out" ? "out" : "in";
    var sideCats = CATS.filter(function (c) { return c.type === side; });
    var all = allAll.filter(function (e) { return e.type === side; });
    var tin = H.sum(ins, function (e) { return e.amount; });
    var tout = H.sum(outs, function (e) { return e.amount; });
    var list = all.filter(function (e) { return AV.tab === "all" || e.cat === AV.tab; }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
    var byCat = sideCats.map(function (c) {
      var s = all.filter(function (e) { return e.cat === c.name; }).reduce(function (a, e) { return a + e.amount; }, 0);
      return { name: c.name, type: c.type, total: s };
    });
    return '<div class="page-head"><div class="lead"><h1>الحسابات</h1><div class="sub">آخر ' + AV.range + " يوم · " + esc(H.branchLabel()) + '</div></div>' +
      '<div class="head-actions"><div class="seg ' + (side === "in" ? "g" : "b") + '">' +
        '<button data-acc-side="in" class="' + (side === "in" ? "on" : "") + '">' + APP.icon("down") + ' وارد</button>' +
        '<button data-acc-side="out" class="' + (side === "out" ? "on" : "") + '">' + APP.icon("up") + ' صادر</button></div>' +
      '<button class="btn" id="acc-print">' + APP.icon("print") + ' طباعة</button>' +
      '<select class="select" id="acc-range" style="width:auto">' +
        [7, 30, 90, 3650].map(function (r) { return '<option value="' + r + '"' + (AV.range === r ? " selected" : "") + ">" + (r > 3000 ? "كل الفترة" : "آخر " + r + " يوم") + "</option>"; }).join("") +
      '</select><button class="btn btn-primary" id="acc-new">' + APP.icon("plus") + " حركة جديدة</button></div></div>" +

      '<div class="stats">' +
        '<div class="stat g"><div class="s-top"><span class="s-lb">داخل</span><span class="s-ic">' + APP.icon("down") + '</span></div><div class="s-val num">' + money0(tin) + "</div><div class=\"s-sub\">" + ins.length + " حركة</div></div>" +
        '<div class="stat r"><div class="s-top"><span class="s-lb">صادر</span><span class="s-ic">' + APP.icon("up") + '</span></div><div class="s-val num">' + money0(tout) + "</div><div class=\"s-sub\">" + outs.length + " حركة</div></div>" +
        '<div class="stat b"><div class="s-top"><span class="s-lb">الصافي</span><span class="s-ic">' + APP.icon("wallet") + '</span></div><div class="s-val num">' + money0(tin - tout) + "</div><div class=\"s-sub\">داخل − صادر</div></div>" +
        '<div class="stat y"><div class="s-top"><span class="s-lb">أكبر بند صادر</span><span class="s-ic">' + APP.icon("chart") + '</span></div><div class="s-val num">' + money0(Math.max.apply(null, [0].concat(outs.map(function (e) { return e.amount; })))) + "</div><div class=\"s-sub\">" + esc(outs.length ? (outs.slice().sort(function (a, b) { return b.amount - a.amount; })[0] || {}).cat || "" : "") + "</div></div>" +
      "</div>" +

      '<div class="cols-2" style="margin-bottom:14px">' +
        '<div class="card"><div class="card-head"><h2>' + APP.icon("chart") + ' الإجماليات بالبند</h2></div><div class="card-body" style="display:flex;flex-direction:column;gap:8px">' +
          byCat.map(function (c) {
            return '<div class="kv"><span>' + esc(c.name) + ' <span class="chip ' + (c.type === "in" ? "g" : "r") + '" style="font-size:9.5px">' + (c.type === "in" ? "داخل" : "صادر") + "</span></span><b class=\"num\">" + money0(c.total) + "</b></div>";
          }).join("") +
        "</div></div>" +
        '<div class="card"><div class="card-head"><h2>' + APP.icon("receipt") + ' آخر الحركات</h2></div><div class="list">' +
          (all.slice().sort(function (a, b) { return a.ts < b.ts ? 1 : -1; }).slice(0, 5).map(function (e) { return rowLi(e); }).join("") || '<div class="empty">مفيش حركات</div>') +
        "</div></div>" +
      "</div>" +

      '<div class="card"><div class="card-head"><h2>' + APP.icon("wallet") + (side === "in" ? ' سجل الحركات الواردة' : ' سجل الحركات الصادرة') + '</h2>' +
        '<div class="filters"><select class="select" id="acc-cat" style="padding:6px 26px 6px 8px;font-size:12px"><option value="all">كل بنود ' + (side === "in" ? "الوارد" : "الصادر") + '</option>' +
        sideCats.map(function (c) { return '<option value="' + esc(c.name) + '"' + (AV.tab === c.name ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("") + "</select></div></div>" +
        '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>التاريخ</th><th>البند</th><th>البيان</th><th>الفرع</th><th class="r">المبلغ</th></tr></thead><tbody>' +
        (list.length ? list.map(function (e) {
          return "<tr><td class=\"num\" style=\"white-space:nowrap\">" + esc(H.fmtDate(e.ts)) + '</td><td><span class="chip ' + "b" + '">' + esc(e.cat) + '</span></td><td>' + esc(e.note || "—") + "</td><td>" + esc(H.branchName(e.branchId)) + '</td><td class="r num" style="font-weight:800">' + (e.type === "in" ? "+" : "−") + money0(e.amount) + "</td></tr>";
        }).join("") : '<tr><td colspan="5"><div class="empty">مفيش حركات في الفترة دي</div></td></tr>') +
        "</tbody></table></div></div>";
  };

  function rowLi(e) {
    return '<div class="li"><div class="av" style="background:var(--soft);color:var(--ink-2)">' + APP.icon(e.type === "in" ? "down" : "up") + '</div>' +
      '<div class="l-main"><div class="l-nm">' + esc(APP.tr(e.cat)) + " · " + esc(APP.tr(e.note || "")) + '</div><div class="l-sub">' + esc(H.fmtDate(e.ts)) + "</div></div>" +
      '<div class="l-end"><div class="l-amt num">' + (e.type === "in" ? "+" : "−") + money0(e.amount) + "</div></div></div>";
  }

  function entryModal(preset) {
    var presetSide = preset === "out" ? "out" : (preset === "in" ? "in" : null);
    var catsFor = presetSide ? CATS.filter(function (c) { return c.type === presetSide; }).concat(CATS.filter(function (c) { return c.type !== presetSide; })) : CATS;
    var m = APP.modal({
      title: "حركة حساب جديدة",
      body: '<div class="form-grid">' +
        '<div class="field"><label>البند</label><select class="select" id="e-cat">' + catsFor.map(function (c) { return '<option value="' + esc(c.name) + '">' + esc(c.name) + " — " + (c.type === "in" ? "داخل" : "صادر") + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label>المبلغ (ج.م)</label><input class="input num" id="e-amt" inputmode="decimal" placeholder="0"></div>' +
        '<div class="field full"><label>البيان</label><input class="input" id="e-note" placeholder="مثال: إيجار شهر ديسمبر"></div>' +
        '<div class="field"><label>التاريخ</label><input class="input" id="e-date" type="date" value="' + H.dayKey(H.nowISO()) + '"></div>' +
        '<div class="field"><label>الفرع</label><select class="select" id="e-branch">' + APP.db.branches.map(function (b) { return '<option value="' + esc(b.id) + '"' + (APP.branch === b.id ? " selected" : "") + ">" + esc(b.name) + "</option>"; }).join("") + "</select></div>" +
        "</div>" +
        '<div class="hint" id="e-hint"></div>',
      foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-primary" id="e-save">حفظ الحركة</button>'
    });
    function hint() {
      var c = catMeta(m.el.querySelector("#e-cat").value);
      m.el.querySelector("#e-hint").textContent = c.hint || "";
    }
    m.el.querySelector("#e-cat").onchange = hint; hint();
    m.el.querySelector("#e-save").onclick = function () {
      var cat = m.el.querySelector("#e-cat").value;
      var amt = num(m.el.querySelector("#e-amt").value);
      if (amt <= 0) return APP.toast("اكتب المبلغ", "r");
      var meta = catMeta(cat);
      var d = m.el.querySelector("#e-date").value || H.dayKey(H.nowISO());
      APP.db.entries.push({ id: H.uid("e"), ts: new Date(d + "T12:00:00").toISOString(), branchId: m.el.querySelector("#e-branch").value, type: meta.type, cat: cat, amount: amt, note: m.el.querySelector("#e-note").value.trim(), ref: "", userId: APP.user.id });
      localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
      m.close(); APP.toast("تم حفظ الحركة"); APP.renderRoute();
    };
  }
  APP.entryModal = entryModal;

  window.afterRender.accounts = function (view) {
    view.querySelector("#acc-new").onclick = function () { entryModal(AV.side); };
    view.addEventListener("click", function (e) {
      var b = e.target.closest("[data-acc-side]");
      if (b) { AV.side = b.dataset.accSide; AV.tab = "all"; APP.renderRoute(); }
    });
    var pb = view.querySelector("#acc-print");
    if (pb) pb.onclick = function () {
      var side = AV.side === "out" ? "out" : "in";
      var list = H.branchScope(APP.db.entries).filter(function (e) { return inRange(e.ts) && e.type === side; }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
      var tot = H.sum(list, function (e) { return e.amount; });
      APP.printTable(side === "in" ? "كشف الحركات الواردة" : "كشف الحركات الصادرة",
        H.branchLabel() + " · آخر " + AV.range + " يوم · " + list.length + " حركة",
        ["التاريخ", "البند", "البيان", "الفرع", "المبلغ"],
        list.map(function (e) { return [H.fmtDate(e.ts), e.cat, e.note || "—", H.branchName(e.branchId), money0(e.amount)]; }),
        "الإجمالي " + money0(tot));
    };
    view.querySelector("#acc-range").onchange = function (e) { AV.range = Number(e.target.value); APP.renderRoute(); };
    view.querySelector("#acc-cat").onchange = function (e) { AV.tab = e.target.value; APP.renderRoute(); };
  };
})();
