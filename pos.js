/* ============ نقطة البيع ============ */
(function () {
  "use strict";
  var H = APP.helpers;
  var esc = H.esc, money = H.money, money0 = H.money0, num = H.num;

  var POS = { cat: "all", q: "", disc: 0, paid: "" };
  APP.POS = POS;

  function cartSubtotal() {
    return APP.cart.reduce(function (a, l) { return a + l.price * l.qty; }, 0);
  }
  function cartTotal() {
    return Math.max(0, Math.round((cartSubtotal() - POS.disc) * 100) / 100);
  }

  function productCard(p) {
    var st = H.stockOf(p.id);
    var c = H.catById(p.categoryId);
    return '<button class="pcard' + (st === 0 ? " out" : "") + '" data-add="' + esc(p.id) + '">' +
      '<div class="pc-cat">' + esc(c ? c.name : "") + '</div>' +
      '<div class="pc-nm">' + esc(p.name) + '</div>' +
      '<div class="pc-foot"><span class="pc-pr num">' + money0(p.price) + '</span><span class="pc-st' + (st <= 2 ? " low" : "") + '">' + (st > 0 ? st + " متاح" : "خلص") + '</span></div>' +
      "</button>";
  }

  window.ViewPOS = function () {
    var prods = APP.db.products.filter(function (p) { return p.active !== false; });
    var cats = APP.db.categories;
    var list = prods.filter(function (p) {
      if (POS.cat !== "all" && p.categoryId !== POS.cat) return false;
      if (POS.q) {
        var q = POS.q.toLowerCase();
        if ((p.name || "").toLowerCase().indexOf(q) === -1 && (p.code || "").toLowerCase().indexOf(q) === -1) return false;
      }
      return true;
    });

    return '<div class="page-head"><div class="lead"><h1>نقطة البيع</h1><div class="sub">' + esc(H.branchLabel()) + " · " + H.L("امسح الباركود أو اختار صنف", "scan the barcode or pick an item") + "</div></div>" +
      '<div class="head-actions"><a class="btn btn-sm" href="#/products">' + APP.icon("box") + " إدارة المنتجات</a></div></div>" +

      '<div class="pos">' +
        '<div class="pos-left">' +
          '<div class="scanbar"><div class="sb-ic">' + APP.icon("scan") + '</div>' +
            '<input id="pos-scan" placeholder="امسح الباركود هنا… أو اكتب اسم الصنف" autocomplete="off" enterkeyhint="search">' +
            '<button class="btn btn-sm" id="pos-clear">مسح</button>' +
          "</div>" +
          '<div class="cats"><button data-cat="all" class="' + (POS.cat === "all" ? "on" : "") + '">كل الأصناف</button>' +
            cats.map(function (c) {
              return '<button data-cat="' + esc(c.id) + '" class="' + (POS.cat === c.id ? "on" : "") + '">' + esc(c.name) + "</button>";
            }).join("") + "</div>" +
          '<div class="prod-grid" id="prod-grid">' + (list.length ? list.map(productCard).join("") : '<div class="empty" style="grid-column:1/-1"><div class="e-ic">' + APP.icon("search") + "</div>مفيش أصناف بالبحث ده</div>") + "</div>" +
        "</div>" +

        '<aside class="cart" id="cart">' +
          '<div class="cart-head"><div class="ch-t">' + APP.icon("receipt") + ' الفاتورة <span class="chip b" id="cart-count">0</span></div>' +
            '<button class="btn btn-sm btn-ghost" id="cart-clear">تفريغ</button></div>' +
          '<div class="cart-lines" id="cart-lines"></div>' +
          '<div class="cart-foot">' +
            '<div class="trow"><span>الإجمالي قبل الخصم</span><b class="num" id="t-sub">0 ج.م</b></div>' +
            '<div class="disc-row">' +
              '<div class="field"><label>خصم (ج.م)</label><input class="input num" id="t-disc" inputmode="decimal" value="' + (POS.disc || "") + '" placeholder="0"></div>' +
              '<div class="field"><label>الإجمالي بعد الخصم</label><input class="input num" id="t-net" inputmode="decimal" value="" placeholder="0"></div>' +
            "</div>" +
            '<div class="trow total"><span>المطلوب</span><b class="num" id="t-total">0 ج.م</b></div>' +
            '<div class="pay-row" id="pay-row">' +
              '<button data-pay="cash" class="on">' + APP.icon("cash") + " كاش</button>" +
              '<button data-pay="wallet" class="w">' + APP.icon("phone") + " محفظة</button>" +
            "</div>" +
            '<div class="field hide" id="wallet-wrap"><label>المحفظة</label><select class="select" id="pay-wallet">' +
              (APP.db.settings.wallets || "فودافون كاش").split(/[,،]/).map(function (w) { return w.trim(); }).filter(Boolean).map(function (w) { return '<option>' + esc(w) + "</option>"; }).join("") +
            "</select></div>" +
            '<button class="btn btn-green btn-lg btn-block" id="pay-go">' + APP.icon("print") + " حفظ وطباعة الريسيت</button>" +
            '<button class="btn btn-block btn-sm" id="pay-save">حفظ بدون طباعة</button>' +
          "</div>" +
        "</aside>" +
      "</div>";
  };

  /* ---------- cart ---------- */
  function renderCart() {
    var box = document.getElementById("cart-lines");
    if (!box) return;
    if (!APP.cart.length) {
      box.innerHTML = APP.trHTML('<div class="empty" style="padding:26px 12px"><div class="e-ic">' + APP.icon("scan") + "</div>الفاتورة فاضية<br><span style='font-size:11px'>امسح باركود القطعة</span></div>");
    } else {
      box.innerHTML = APP.cart.map(function (l, i) {
        return '<div class="cline"><div class="l-main"><div class="c-nm">' + esc(l.name) + '</div><div class="c-cd num">' + esc(l.code) + '</div></div>' +
          '<div class="c-end"><div class="c-pr num">' + money0(l.price) + '</div></div>' +
          '<button class="c-del" data-del="' + i + '" aria-label="حذف">' + APP.icon("x") + "</button></div>";
      }).join("");
    }
    var sub = cartSubtotal();
    document.getElementById("cart-count").textContent = APP.cart.length;
    document.getElementById("t-sub").textContent = money0(sub);
    var net = document.getElementById("t-net");
    if (net && document.activeElement !== net) net.value = APP.cart.length ? String(cartTotal()) : "";
    document.getElementById("t-total").textContent = money0(cartTotal());
  }
  APP.renderCart = renderCart;

  function addProduct(p, piece) {
    var pc = piece || H.freePiece(p.id);
    if (!pc) { APP.toast("مفيش رصيد من «" + p.name + "» — اعمل استلام كمية الأول", "r"); return false; }
    APP.cart.push({ pieceId: pc.id, productId: p.id, code: pc.code, name: p.name, price: pc.price || p.price, cost: p.cost || 0, qty: 1, discount: 0 });
    renderCart();
    return true;
  }
  APP.addProduct = addProduct;

  function scan(raw) {
    var q = String(raw || "").trim();
    if (!q) return;
    var pc = APP.db.pieces.find(function (x) { return x.code === q; });
    if (pc) {
      if (pc.status !== "in") { APP.toast("القطعة دي اتباعت قبل كده (" + q + ")", "r"); return; }
      var p = H.prodById(pc.productId);
      if (p) addProduct(p, pc);
      return;
    }
    var prod = APP.db.products.find(function (x) { return (x.code || "").toLowerCase() === q.toLowerCase(); });
    if (!prod) {
      var byName = APP.db.products.filter(function (x) { return (x.name || "").toLowerCase().indexOf(q.toLowerCase()) > -1; });
      if (byName.length === 1) { addProduct(byName[0]); return; }
      if (byName.length > 1) { APP.toast("في أكتر من صنف بالاسم ده — اختار من القائمة", "r"); return; }
      APP.toast("الباركود غير معروف: " + q, "r");
      return;
    }
    addProduct(prod);
  }
  APP.scan = scan;

  function checkout(print) {
    if (!APP.cart.length) return APP.toast("الفاتورة فاضية", "r");
    var method = POS.pay || "cash";
    var wallet = method === "wallet" ? (document.getElementById("pay-wallet") || {}).value || "" : "";
    var no = H.nextNo("sale");
    var lines = APP.cart.map(function (l) {
      return { productId: l.productId, code: l.code, name: l.name, price: l.price, cost: l.cost, qty: l.qty, discount: 0 };
    });
    var sub = cartSubtotal();
    var total = cartTotal();
    var sale = {
      id: H.uid("s"), no: no, ts: H.nowISO(), branchId: APP.branch === "all" ? (APP.db.branches[0] || {}).id : APP.branch,
      userId: APP.user.id, lines: lines, subtotal: sub, discount: Math.max(0, Math.min(POS.disc, sub)), total: total,
      method: method, wallet: wallet, customer: "", note: ""
    };
    lines.forEach(function (l) { l.saleId = sale.id; });
    APP.cart.forEach(function (l) {
      var pc = APP.db.pieces.find(function (x) { return x.id === l.pieceId; });
      if (pc) { pc.status = "sold"; pc.saleId = sale.id; pc.soldAt = sale.ts; }
    });
    APP.db.sales.push(sale);
    APP.db.entries.push({ id: H.uid("e"), ts: sale.ts, branchId: sale.branchId, type: "in", cat: "وارد", amount: sale.total, note: "فاتورة #" + sale.no, ref: sale.id, userId: APP.user.id });
    APP.cart = []; POS.disc = 0;
    var db = APP.db;
    localStorage.setItem("ragab_pos_v1", JSON.stringify(db));
    if (print) APP.printReceipt(sale);
    APP.toast("تم حفظ الفاتورة #" + sale.no + " · " + money0(sale.total), "g");
    APP.renderRoute();
  }
  APP.checkout = checkout;

  window.afterRender = window.afterRender || {};
  window.afterRender.pos = function (view) {
    renderCart();
    var scanInput = view.querySelector("#pos-scan");
    scanInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        scan(scanInput.value);
        scanInput.value = "";
        var grid = view.querySelector("#prod-grid");
        grid.innerHTML = currentList().map(productCard).join("") || emptyGrid();
        scanInput.focus();
      }
    });
    scanInput.addEventListener("input", function () {
      var v = scanInput.value.trim();
      var grid = view.querySelector("#prod-grid");
      if (!v) { POS.q = ""; grid.innerHTML = currentList().map(productCard).join("") || emptyGrid(); return; }
      var q = v.toLowerCase();
      var hits = APP.db.products.filter(function (p) { return (p.name || "").toLowerCase().indexOf(q) > -1 || (p.code || "").toLowerCase().indexOf(q) > -1; });
      grid.innerHTML = hits.length ? hits.map(productCard).join("") : emptyGrid();
    });
    function emptyGrid() { return '<div class="empty" style="grid-column:1/-1"><div class="e-ic">' + APP.icon("search") + "</div>مفيش أصناف بالبحث ده</div>"; }
    function currentList() {
      return APP.db.products.filter(function (p) {
        if (p.active === false) return false;
        if (POS.cat !== "all" && p.categoryId !== POS.cat) return false;
        return true;
      });
    }
    view.addEventListener("click", function (e) {
      var cat = e.target.closest("[data-cat]");
      if (cat) { POS.cat = cat.dataset.cat; APP.renderRoute(); return; }
      var add = e.target.closest("[data-add]");
      if (add) { var p = H.prodById(add.dataset.add); if (p) addProduct(p); return; }
      var del = e.target.closest("[data-del]");
      if (del) { APP.cart.splice(Number(del.dataset.del), 1); renderCart(); return; }
      var pay = e.target.closest("[data-pay]");
      if (pay) {
        POS.pay = pay.dataset.pay;
        view.querySelectorAll("[data-pay]").forEach(function (b) { b.classList.toggle("on", b.dataset.pay === POS.pay); });
        view.querySelector("#wallet-wrap").classList.toggle("hide", POS.pay !== "wallet");
        return;
      }
      if (e.target.closest("#cart-clear")) { APP.cart = []; POS.disc = 0; renderCart(); view.querySelector("#t-disc").value = ""; return; }
      if (e.target.closest("#pos-clear")) { scanInput.value = ""; POS.q = ""; APP.renderRoute(); return; }
      if (e.target.closest("#pay-go")) return checkout(true);
      if (e.target.closest("#pay-save")) return checkout(false);
    });
    var discEl = view.querySelector("#t-disc");
    discEl.addEventListener("input", function () {
      POS.disc = Math.max(0, num(discEl.value));
      if (POS.disc > cartSubtotal()) POS.disc = cartSubtotal();
      renderCart();
    });
    var netEl = view.querySelector("#t-net");
    netEl.addEventListener("input", function () {
      var v = num(netEl.value);
      POS.disc = Math.max(0, Math.round((cartSubtotal() - v) * 100) / 100);
      discEl.value = POS.disc ? String(POS.disc) : "";
      document.getElementById("t-total").textContent = money0(cartTotal());
    });
    setTimeout(function () { if (window.innerWidth > 820) scanInput.focus(); }, 80);
  };
})();
