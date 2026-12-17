/* ============ المنتجات والباركود ============ */
(function () {
  "use strict";
  var H = APP.helpers;
  var esc = H.esc, money = H.money, money0 = H.money0, num = H.num;

  var PV = { q: "", cat: "all" };
  APP.PV = PV;

  function rowHTML(p) {
    var st = H.stockOf(p.id);
    var unprinted = APP.db.pieces.filter(function (pc) { return pc.productId === p.id && pc.status === "in" && !pc.printedAt; }).length;
    var c = H.catById(p.categoryId);
    return '<tr>' +
      '<td><div style="font-weight:700;font-size:12.5px">' + esc(p.name) + '</div><div style="font-size:10.5px;color:var(--faint)" class="num">' + esc(p.code) + "</div></td>" +
      '<td><span class="chip ' + esc(c ? c.color : "") + '">' + esc(c ? c.name : "—") + "</span></td>" +
      '<td class="num">' + money0(p.cost) + '</td>' +
      '<td class="num" style="font-weight:800">' + money0(p.price) + '</td>' +
      '<td class="num"><b style="color:' + (st === 0 ? "var(--red)" : st <= 2 ? "var(--gold)" : "var(--ink)") + '">' + st + "</b>" + (unprinted ? ' <span class="chip y" style="font-size:9.5px">' + unprinted + " بدون طباعة</span>" : "") + "</td>" +
      '<td class="r" style="white-space:nowrap">' +
        '<button class="btn btn-sm" data-gen="' + esc(p.id) + '">' + APP.icon("barcode") + " باركود</button> " +
        '<button class="btn btn-sm btn-ghost" data-edit="' + esc(p.id) + '">' + APP.icon("edit") + "</button>" +
      "</td></tr>";
  }

  window.ViewProducts = function () {
    var list = APP.db.products.filter(function (p) {
      if (PV.cat !== "all" && p.categoryId !== PV.cat) return false;
      if (PV.q) {
        var q = PV.q.toLowerCase();
        if ((p.name || "").toLowerCase().indexOf(q) === -1 && (p.code || "").toLowerCase().indexOf(q) === -1) return false;
      }
      return true;
    });
    var stockTotal = APP.db.pieces.filter(function (pc) { return pc.status === "in"; }).length;
    var owner = APP.user.role === "owner";
    return '<div class="page-head"><div class="lead"><h1>المنتجات</h1><div class="sub">' + APP.db.products.length + " صنف · " + stockTotal + " قطعة في المخزن</div></div>" +
      '<div class="head-actions">' +
        '<button class="btn" id="prd-labels">' + APP.icon("print") + " طباعة باركودات</button>" +
        (owner ? '<button class="btn btn-primary" id="prd-new">' + APP.icon("plus") + " صنف جديد</button>" : "") +
      "</div></div>" +

      '<div class="card" style="margin-bottom:14px"><div class="card-body" style="padding:12px 14px">' +
        '<div class="filters">' +
          '<div style="position:relative;flex:1;min-width:180px"><input class="input" id="prd-q" placeholder="ابحث بالاسم أو الكود" value="' + esc(PV.q) + '" style="padding-inline-start:34px">' +
            '<span style="position:absolute;inset-inline-start:10px;top:9px;color:var(--faint);width:17px;height:17px">' + APP.icon("search") + "</span></div>" +
          '<select class="select" id="prd-cat"><option value="all">كل الفئات</option>' + APP.db.categories.map(function (c) {
            return '<option value="' + esc(c.id) + '"' + (PV.cat === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
          }).join("") + "</select>" +
        "</div>" +
      "</div></div>" +

      '<div class="card"><div style="overflow-x:auto"><table class="tbl"><thead><tr>' +
        "<th>الصنف</th><th>الفئة</th><th>التكلفة</th><th>سعر البيع</th><th>المتاح</th><th></th>" +
        "</tr></thead><tbody>" +
        (list.length ? list.map(rowHTML).join("") : '<tr><td colspan="6"><div class="empty"><div class="e-ic">' + APP.icon("box") + "</div>مفيش أصناف — ابدأ بإضافة صنف</div></td></tr>") +
      "</tbody></table></div></div>";
  };

  /* ---------- product form ---------- */
  function productModal(id) {
    var p = id ? H.prodById(id) : null;
    var isNew = !p;
    p = p || { id: "", name: "", categoryId: APP.db.categories[0] ? APP.db.categories[0].id : "", cost: "", price: "", code: "" };
    var body =
      '<div class="form-grid">' +
        '<div class="field full"><label>اسم الصنف</label><input class="input" id="f-name" value="' + esc(p.name) + '" placeholder="مثال: شاحن سامسونج 25 وات"></div>' +
        '<div class="field"><label>الفئة</label><select class="select" id="f-cat">' + APP.db.categories.map(function (c) {
          return '<option value="' + esc(c.id) + '"' + (p.categoryId === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
        }).join("") + "</select></div>" +
        '<div class="field"><label>كود الصنف</label><input class="input num" id="f-code" value="' + esc(p.code || "") + '" placeholder="تلقائي"></div>' +
        '<div class="field"><label>سعر التكلفة (ج.م)</label><input class="input num" id="f-cost" inputmode="decimal" value="' + esc(p.cost || "") + '"></div>' +
        '<div class="field"><label>سعر البيع (ج.م)</label><input class="input num" id="f-price" inputmode="decimal" value="' + esc(p.price || "") + '"></div>' +
        (isNew ? '<div class="field"><label>الكمية الابتدائية</label><input class="input num" id="f-qty" inputmode="numeric" value="1"></div>' +
          '<div class="field"><label>الفرع</label><select class="select" id="f-branch">' + APP.db.branches.map(function (b) { return '<option value="' + esc(b.id) + '">' + esc(b.name) + "</option>"; }).join("") + "</select></div>" : "") +
      "</div>" +
      (isNew ? '<div class="hint">كل قطعة بتاخد باركود لوحدها بسعرها — تقدر تطبعهم بعد الحفظ.</div>' : "");
    var m = APP.modal({
      title: isNew ? "صنف جديد" : "تعديل صنف",
      body: body,
      foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-primary" id="f-save">حفظ</button>'
    });
    m.el.querySelector("#f-save").onclick = function () {
      var name = m.el.querySelector("#f-name").value.trim();
      var price = num(m.el.querySelector("#f-price").value);
      if (!name) return APP.toast("اكتب اسم الصنف", "r");
      if (price <= 0) return APP.toast("اكتب سعر البيع", "r");
      var obj = isNew ? { id: H.uid("p"), createdAt: H.nowISO(), active: true } : p;
      obj.name = name;
      obj.categoryId = m.el.querySelector("#f-cat").value;
      obj.code = m.el.querySelector("#f-code").value.trim() || obj.code || "P" + String(1000 + APP.db.products.length + 1);
      obj.cost = num(m.el.querySelector("#f-cost").value);
      obj.price = price;
      var made = [];
      if (isNew) {
        APP.db.products.push(obj);
        var qty = Math.max(0, Math.round(num(m.el.querySelector("#f-qty").value)));
        var br = m.el.querySelector("#f-branch").value;
        for (var i = 0; i < qty; i++) {
          var pc = { id: H.uid("pc"), code: H.nextPieceCode(), productId: obj.id, price: obj.price, branchId: br, status: "in", createdAt: H.nowISO() };
          APP.db.pieces.push(pc); made.push(pc);
        }
      }
      localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
      m.close();
      APP.toast(isNew ? "تم إضافة الصنف" + (made.length ? " و" + made.length + " باركود" : "") : "تم التعديل");
      APP.renderRoute();
      if (made.length) labelModal(obj, made);
    };
  }
  APP.productModal = productModal;

  /* ---------- generate barcodes ---------- */
  function genModal(id) {
    var p = H.prodById(id);
    if (!p) return;
    var m = APP.modal({
      title: "توليد باركود — " + p.name,
      body:
        '<div class="form-grid">' +
          '<div class="field"><label>عدد الباركودات (قطع)</label><input class="input num" id="g-qty" inputmode="numeric" value="1"></div>' +
          '<div class="field"><label>السعر المطبوع (ج.م)</label><input class="input num" id="g-price" inputmode="decimal" value="' + esc(p.price) + '"></div>' +
          '<div class="field full"><label>الفرع</label><select class="select" id="g-branch">' + APP.db.branches.map(function (b) { return '<option value="' + esc(b.id) + '"' + (APP.branch === b.id ? " selected" : "") + ">" + esc(b.name) + "</option>"; }).join("") + "</select></div>" +
        "</div>" +
        '<div class="hint">كل قطعة تاخد باركود فريد ومطبوع عليه سعرها، ويتلزق على القطعة. لما تتباع بالاسكانر بتخرج من المخزن لوحدها.</div>',
      foot: '<button class="btn" data-close>إلغاء</button><div class="spacer"></div><button class="btn btn-primary" id="g-go">توليد وطباعة</button>'
    });
    m.el.querySelector("#g-go").onclick = function () {
      var qty = Math.max(1, Math.round(num(m.el.querySelector("#g-qty").value)));
      var price = num(m.el.querySelector("#g-price").value) || p.price;
      var br = m.el.querySelector("#g-branch").value;
      var made = [];
      for (var i = 0; i < qty; i++) {
        var pc = { id: H.uid("pc"), code: H.nextPieceCode(), productId: p.id, price: price, branchId: br, status: "in", createdAt: H.nowISO() };
        APP.db.pieces.push(pc); made.push(pc);
      }
      localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
      m.close();
      APP.toast("تم توليد " + made.length + " باركود");
      labelModal(p, made);
    };
  }
  APP.genModal = genModal;

  /* ---------- label print modal ---------- */
  function labelModal(p, pieces) {
    var sheetHTML = APP.labelsHTML(pieces);
    var m = APP.modal({
      wide: true,
      title: "طباعة الباركود (" + pieces.length + " ملصق)",
      body: '<div style="background:var(--soft);border-radius:14px;padding:12px;max-height:52vh;overflow:auto">' +
        '<div style="background:#fff;border-radius:10px;padding:6mm;box-shadow:var(--shadow-sm)">' + sheetHTML + "</div></div>" +
        '<div class="hint">ورق A4 · ٣ ملصقات في الصف · كل ملصق فيه الاسم والباركود والسعر. بعد الطباعة تلزق كل ملصق على قطعة.</div>',
      foot: '<button class="btn" data-close>تم</button><div class="spacer"></div><button class="btn btn-primary" id="l-print">' + APP.icon("print") + " طباعة الملصقات</button>"
    });
    m.el.querySelector("#l-print").onclick = function () {
      pieces.forEach(function (pc) { pc.printedAt = H.nowISO(); });
      localStorage.setItem("ragab_pos_v1", JSON.stringify(APP.db));
      APP.printLabels(pieces, p);
    };
  }
  APP.labelModal = labelModal;

  window.afterRender.products = function (view) {
    var q = view.querySelector("#prd-q");
    q.addEventListener("input", function () { PV.q = q.value.trim(); APP.renderRoute(); var el = document.getElementById("prd-q"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } });
    view.querySelector("#prd-cat").onchange = function (e) { PV.cat = e.target.value; APP.renderRoute(); };
    var nw = view.querySelector("#prd-new");
    if (nw) nw.onclick = function () { productModal(null); };
    view.addEventListener("click", function (e) {
      var ed = e.target.closest("[data-edit]");
      if (ed) return productModal(ed.dataset.edit);
      var gen = e.target.closest("[data-gen]");
      if (gen) return genModal(gen.dataset.gen);
      if (e.target.closest("#prd-labels")) {
        var unprinted = APP.db.pieces.filter(function (pc) { return pc.status === "in" && !pc.printedAt; });
        if (!unprinted.length) return APP.toast("مفيش باركودات جديدة محتاجة طباعة", "r");
        var byProd = {};
        unprinted.forEach(function (pc) { (byProd[pc.productId] = byProd[pc.productId] || []).push(pc); });
        var body = '<div class="list">' + Object.keys(byProd).map(function (pid) {
          var pr = H.prodById(pid) || { name: "—" };
          return '<div class="li"><div class="av">' + byProd[pid].length + '</div><div class="l-main"><div class="l-nm">' + esc(pr.name) + '</div><div class="l-sub">' + money0(byProd[pid][0].price) + " · باركود جديد</div></div>" +
            '<button class="btn btn-sm" data-print-group="' + esc(pid) + '">طباعة</button></div>';
        }).join("") + "</div>";
        var mm = APP.modal({ title: "باركودات محتاجة طباعة", body: body, foot: '<button class="btn" data-close>إغلاق</button><div class="spacer"></div><button class="btn btn-primary" id="print-all">طباعة الكل</button>' });
        mm.el.querySelector("#print-all").onclick = function () { APP.printLabels(unprinted); };
        mm.el.addEventListener("click", function (e) {
          var b = e.target.closest("[data-print-group]");
          if (b) APP.printLabels(byProd[b.dataset.printGroup]);
        });
      }
    });
  };
})();
