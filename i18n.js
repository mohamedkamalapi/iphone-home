/* ============ اللغة: عربي / إنجليزي ============ */
(function () {
  "use strict";
  var LANG_KEY = "ragab_pos_lang";

  var EN = {
    /* --- shell / nav --- */
    "لوحة التحكم": "Dashboard", "نقطة البيع": "Point of Sale", "المنتجات": "Products",
    "الصيانة": "Maintenance", "الحسابات": "Accounts", "التقارير": "Reports", "الإعدادات": "Settings",
    "كل الفروع": "All branches", "تسجيل الخروج": "Log out", "خروج": "Log out", "النسخة": "Version",
    "المالك": "Owner", "كاشير": "Cashier", "فني صيانة": "Technician", "مستخدم": "User",
    /* --- suppliers / receipts / accounts sides --- */
    "الموردون": "Suppliers", "الاستلامات": "Stock receipts", "استلام بضاعة": "Receive stock",
    "العملاء": "Customers", "كشف الموردين": "Suppliers list", "كشف العملاء": "Customers list",
    "تحميل الباركودات": "Download barcodes", "طباعة كل الباركودات": "Print all barcodes",
    "اسم المورد": "Supplier name", "بدون مورد": "No supplier", "التكلفة": "Cost",
    "عدد القطع": "Pieces", "طباعة الكشف": "Print list", "كشف حساب": "Statement",
    "الوارد": "Incoming", "الصادر": "Outgoing", "حركة واردة": "Incoming", "حركة صادرة": "Outgoing",
    "المورد": "Supplier", "الاستلام": "Receipt", "استلام جديد": "New receipt",
        /* --- home wall --- */
    "النهاردة": "Today", "فواتير": "invoices", "متابعة الفاتورة": "Open invoice",
    "مسح باركود": "Scan barcode", "متاح": "in stock", "الفاتورة": "Invoice",
    /* --- common --- */
    "إلغاء": "Cancel", "إغلاق": "Close", "تم": "Done", "حفظ": "Save", "فتح": "Open", "الكل": "All",
    "اليوم": "Today", "بحث": "Search", "طباعة": "Print", "تفريغ": "Clear", "تسليم": "Deliver",
    "مسح": "Clear", "دخول": "Sign in", "تطبيق": "Apply", "الكال": "All",
    "بدون فئة": "No category", "بدون رقم": "No phone", "بدون وصف": "No description",
    "خلص": "Out of stock", "مخصص": "Custom", "كل الفترة": "All time",
    /* --- auth / setup --- */
    "تجهيز النظام": "Set up the system",
    "أول مرة تفتح البرنامج · اعمل حساب المالك وبيانات المحل": "First run · create the owner account and shop details",
    "اسم المحل": "Shop name", "اسمك": "Your name", "اسم المستخدم": "Username", "كلمة السر": "Password",
    "مثال: أحمد رجب": "e.g. Ahmed Ragab", "٦ حروف على الأقل": "At least 6 characters",
    "إنشاء الحساب وبدء الشغل": "Create account and start",
    "البيانات محفوظة على الجهاز ده · تقدر تعمل نسخة احتياطية من الإعدادات": "Data is saved on this device · you can export a backup from Settings",
    "تم تجهيز النظام": "System is ready", "تسجيل الدخول": "Sign in",
    "اسم المستخدم غير موجود": "Username not found", "كلمة السر غلط": "Wrong password",
    "كلمة السر ٦ حروف على الأقل": "Password must be at least 6 characters",
    "اسم المستخدم موجود": "Username already exists",
    "الفرع الرئيسي": "Main branch",
    /* --- dashboard --- */
    "مبيعات اليوم": "Sales today", "ربح اليوم": "Profit today", "صيانة على الكونتر": "Service on counter",
    "قطع في المخزن": "Items in stock", "بعد خصم تكلفة البضاعة": "After item cost",
    "آخر الفواتير": "Latest invoices", "آخر ٧ أيام": "Last 7 days", "محتاج متابعة": "Needs attention",
    "افتح شاشة الصيانة": "Open the maintenance screen", "كله تمام": "All good",
    "مفيش فواتير لسه": "No invoices yet", "فاتورة جديدة": "New invoice",
    "خصم": "Discount", "خصم (ج.م)": "Discount (EGP)",
    /* --- POS --- */
    "امسح الباركود هنا… أو اكتب اسم الصنف": "Scan the barcode here… or type the item name",
    "كل الأصناف": "All items", "الفاتورة": "Invoice", "مفيش أصناف بالبحث ده": "No items match this search",
    "الإجمالي قبل الخصم": "Subtotal", "الإجمالي بعد الخصم": "Total after discount", "المطلوب": "Total due",
    "كاش": "Cash", "محفظة": "Wallet", "المحفظة": "Wallet", "الفاتورة فاضية": "The invoice is empty",
    "امسح باركود القطعة": "Scan the item barcode",
    "حفظ وطباعة الريسيت": "Save & print receipt", "حفظ بدون طباعة": "Save without printing",
    "إدارة المنتجات": "Manage products", "مفيش رصيد من «": "Out of stock: «",
    "القطعة دي اتباعت قبل كده (": "This item was already sold (",
    "في أكتر من صنف بالاسم ده — اختار من القائمة": "More than one item has this name — pick from the list",
    "الباركود غير معروف: ": "Unknown barcode: ",
    /* --- products --- */
    "طباعة باركودات": "Print barcodes", "صنف جديد": "New product", "تعديل صنف": "Edit product",
    "ابحث بالاسم أو الكود": "Search by name or code", "كل الفئات": "All categories",
    "الصنف": "Product", "الفئة": "Category", "التكلفة": "Cost", "سعر البيع": "Sale price",
    "المتاح": "In stock", "مفيش أصناف — ابدأ بإضافة صنف": "No products yet — add your first one",
    "اسم الصنف": "Product name", "كود الصنف": "Product code", "تلقائي": "Automatic",
    "سعر التكلفة (ج.م)": "Cost price (EGP)", "سعر البيع (ج.م)": "Sale price (EGP)",
    "الكمية الابتدائية": "Initial quantity", "الفرع": "Branch",
    "كل قطعة بتاخد باركود لوحدها بسعرها — تقدر تطبعهم بعد الحفظ.": "Every piece gets its own barcode with its price — you can print them right after saving.",
    "اكتب اسم الصنف": "Enter the product name", "اكتب سعر البيع": "Enter the sale price",
    "تم إضافة الصنف": "Product added", "تم التعديل": "Saved", "باركود": "barcodes",
    "توليد باركود —": "Generate barcode —", "عدد الباركودات (قطع)": "Number of barcodes (pieces)",
    "السعر المطبوع (ج.م)": "Printed price (EGP)",
    "كل قطعة تاخد باركود فريد ومطبوع عليه سعرها، ويتلزق على القطعة. لما تتباع بالاسكنر بتخرج من المخزن لوحدها.": "Each piece gets a unique barcode with its price printed on it, stuck to the piece. Scanning it at checkout takes it out of stock.",
    "توليد وطباعة": "Generate & print", "تم توليد": "Generated", "طباعة الملصقات": "Print labels",
    "ملصق": "labels", "مفيش باركودات جديدة محتاجة طباعة": "No new barcodes need printing",
    "باركود جديد": "new barcode", "باركودات محتاجة طباعة": "Barcodes to print",
    "طباعة الكل": "Print all", "بدون طباعة": "unprinted",
    "ورق A4 · ٣ ملصقات في الصف · كل ملصق فيه الاسم والباركود والسعر. بعد الطباعة تلزق كل ملصق على قطعة.": "A4 paper · 3 labels per row · each label carries the name, barcode and price. Stick each label on a piece after printing.",
    "معاينة الملصقات": "Labels preview", "ملصق الباركود": "Barcode label",
    "عدد الملصقات في الصف": "Labels per row", "السعر على الملصق": "Price on label",
    "يظهر": "Show", "مايظهرش": "Hide", "معاينة ملصق": "Preview label",
    "كل قطعة ليها باركود فريد مطبوع عليه سعرها — تقدر تولّد ٢٠ باركود لـ٢٠ شاشة مرة واحدة.": "Every piece has its own barcode with its price — generate 20 barcodes for 20 screens in one go.",
    "· ملصقات باركود": "· barcode labels",
    /* --- maintenance --- */
    "في انتظار": "Waiting", "تم التسليم": "Delivered", "جهاز جديد": "New device",
    "استلام جهاز للصيانة": "Receive a device for service", "تعديل بيانات الصيانة": "Edit service record",
    "اسم العميل": "Customer name", "رقم الموبايل": "Mobile number", "الماركة": "Brand", "الموديل": "Model",
    "اللون": "Color", "سعر التصليح المبدئي": "Estimated repair price",
    "العيب / الملاحظات": "Issue / notes", "الحالة": "Status",
    "اسم العميل": "Customer name", "أبيض": "White", "أسود": "Black", "أزرق": "Blue",
    "شاشة مكسورة، مش بيشحن…": "Broken screen, not charging…",
    "اكتب اسم العميل": "Enter the customer name", "اكتب رقم الموبايل": "Enter the mobile number",
    "تأكيد التسليم": "Confirm delivery", "مفيش أجهزة على الكونتر": "No devices on the counter",
    "مفيش حاجة هنا": "Nothing here", "تم تسليم الجهاز وتسجيل": "Device delivered and recorded",
    "هيتم تسليم": "You are delivering", "للعميل": "to the customer",
    "، ويتسجل": ", and", "في حساب الصيانات كإيراد.": "will be recorded as service income.",
    /* --- accounts --- */
    "وارد": "Sales income", "داخل": "Cash in", "صيانات": "Service income",
    "صادر": "Purchases & expenses", "إيجارات": "Rent", "مرتبات": "Salaries",
    "مبيعات الكاشير (تتسجل أوتوماتيك)": "Cashier sales (recorded automatically)",
    "مبالغ داخلة للدرج": "Cash added to the drawer",
    "إيراد الصيانة (أوتوماتيك عند التسليم)": "Service income (recorded on delivery)",
    "بضاعة ومشتريات ومصاريف": "Goods, purchases and expenses", "إيجار المحل": "Shop rent",
    "مرتبات الفريق": "Team salaries", "الصافي": "Net", "داخل − صادر": "In − out",
    "أكبر بند صادر": "Largest expense", "الإجماليات بالبند": "Totals by category",
    "آخر الحركات": "Latest entries", "سجل الحركات": "Ledger", "كل البنود": "All categories",
    "التاريخ": "Date", "البند": "Category", "البيان": "Description", "المبلغ": "Amount",
    "مفيش حركات": "No entries", "مفيش حركات في الفترة دي": "No entries in this period",
    "حركة جديدة": "New entry", "حركة حساب جديدة": "New account entry",
    "المبلغ (ج.م)": "Amount (EGP)", "مثال: إيجار شهر ديسمبر": "e.g. December rent",
    "حفظ الحركة": "Save entry", "اكتب المبلغ": "Enter the amount", "تم حفظ الحركة": "Entry saved",
    "أخرى": "Other", "حركة": "transactions",
    /* --- reports --- */
    "٧ أيام": "7 days", "٣٠ يوم": "30 days", "تصدير Excel": "Export Excel",
    "إجمالي المبيعات": "Total sales", "ربح البضاعة": "Gross profit", "إيراد الصيانة": "Service income",
    "الصافي بعد المصاريف": "Net after expenses", "المبيعات بالفئة": "Sales by category",
    "طرق الدفع": "Payment methods", "محفظة / تحويل": "Wallet / transfer",
    "عدد الأصناف المتباعة": "Items sold", "متوسط الفاتورة": "Average invoice",
    "أعلى الأصناف": "Top products", "الكمية": "Qty", "الإيراد": "Revenue", "الربح": "Profit",
    "ملخص يومي": "Daily summary", "فواتير": "Invoices", "المبيعات": "Sales", "مفيش بيانات": "No data",
    "مفيش مبيعات في الفترة دي": "No sales in this period", "من": "From", "إلى": "To",
    "النوع": "Type", "مبيعات": "Sales", "صيانة": "Service", "مصاريف": "Expenses",
    "الإجمالي": "Total", "تقرير-": "report-",
    "تم تصدير الملف — يفتح في Excel": "File exported — opens in Excel",
    /* --- settings --- */
    "الإعدادات للمالك بس": "Settings are for the owner only",
    "كل حاجة في النظام قابلة للتعديل من هنا": "Everything in the system can be edited here",
    "بيانات المحل": "Shop details", "شكل الطباعة": "Print layout", "الفروع": "Branches",
    "المستخدمين": "Users", "الفئات": "Categories", "النسخ الاحتياطي": "Backup",
    "الوصف تحت الاسم": "Tagline", "العنوان": "Address",
    "المحافظات المتاحة في الدفع": "Payment wallets", "حفظ البيانات": "Save details",
    "عن البرنامج": "About", "الأصناف": "Products", "القطع في المخزن": "Items in stock",
    "الفواتير": "Invoices",
    "البيانات محفوظة على الجهاز ده. للشغل على أكتر من جهاز بنفس الوقت محتاجين نسخة سحابية (سيرفر) — بنجهزها.": "Data is stored on this device. Working from several devices at once needs a cloud copy (server) — we are preparing it.",
    "إيصال البيع": "Sales receipt", "كلام أسفل الريسيت": "Receipt footer",
    "عرض ورق الريسيت": "Receipt paper width", "٨٠ مم (طابعة حرارية)": "80 mm (thermal printer)",
    "٥٨ مم": "58 mm", "اسم الكاشير على الريسيت": "Cashier name on receipt",
    "معاينة ريسيت": "Preview receipt", "معاينة الريسيت": "Receipt preview",
    "فرع جديد": "New branch", "تعديل فرع": "Edit branch", "اسم الفرع": "Branch name",
    "مستخدم جديد": "New user", "تعديل مستخدم": "Edit user", "الاسم": "Name",
    "الصلاحية": "Role", "المالك — كل حاجة": "Owner — full access",
    "كاشير — بيع وصيانة": "Cashier — sales & service", "فني صيانة — صيانة بس": "Technician — service only",
    "كلمة سر جديدة (اختياري)": "New password (optional)",
    "سيبها فاضية لو مش هتتغير": "Leave empty to keep it",
    "اكتب الاسم واسم المستخدم": "Enter the name and username",
    "فئة جديدة": "New category", "تعديل فئة": "Edit category", "اسم الفئة": "Category name",
    "اللون": "Color", "اكتب اسم الفئة": "Enter the category name",
    "اكتب اسم الفرع": "Enter the branch name", "تم الحفظ": "Saved",
    "نسخة احتياطية": "Backup",
    "نزّل ملف فيه كل بيانات المحل (منتجات، باركودات، فواتير، صيانة، حسابات) واحتفظ بيه. ترجّعه في أي وقت أو على جهاز تاني.": "Download a file with all shop data (products, barcodes, invoices, service, accounts). Restore it any time or on another device.",
    "تنزيل نسخة": "Download backup", "استرجاع نسخة": "Restore backup",
    "بيانات تجريبية": "Demo data",
    "لو عايز تشوف البرنامج شغال بمنتجات وفواتير جاهزة (للعرض على عميل مثلًا). بتضاف جنب بياناتك.": "Fill the app with sample products and invoices (handy for showing a customer). Added alongside your data.",
    "إضافة بيانات تجريبية": "Add demo data", "مسح كل البيانات": "Delete all data",
    "هيتم مسح كل المنتجات والباركودات والفواتير والصيانة والحسابات. الحسابات (المستخدمين) هتفضل. الأفضل تنزّل نسخة احتياطية الأول.": "All products, barcodes, invoices, service records and accounts will be deleted. Users stay. Download a backup first.",
    "مسح نهائي": "Delete permanently", "تم المسح": "Deleted",
    "مفيش قطع في المخزن للمعاينة": "No pieces in stock to preview",
    "نسخة-": "backup-", "تم تنزيل النسخة": "Backup downloaded", "ملف غير صالح": "Invalid file",
    "تم استرجاع النسخة": "Backup restored", "الملف مش نسخة صحيحة": "This is not a valid backup",
    "تمت إضافة بيانات تجريبية": "Demo data added", "محل الموبايل": "Mobile shop",
    /* --- print --- */
    "فاتورة": "Invoice", "طريقة الدفع": "Payment", "إيصال استلام جهاز للصيانة": "Device service receipt",
    "العميل": "Customer", "الموبايل": "Mobile", "الجهاز": "Device",
    "العيب: ": "Issue: ", "الاستلام بموجب الإيصال ده · المدة حسب توافر قطعة الغيار": "Collect with this receipt · time depends on spare-part availability",
    "— تقرير المبيعات": "— Sales report", "· طُبع": "· printed",
    "لا توجد فواتير": "No invoices", "لا توجد بيانات": "No data",
    /* --- data defaults --- */
    "موبايلات": "Phones", "شواحن": "Chargers", "وصلات": "Cables", "سماعات": "Headphones",
    "شاشات حماية": "Screen protectors", "جرابات": "Cases", "بلوجات": "Power adapters",
    "فودافون كاش": "Vodafone Cash", "إنستاباي": "InstaPay", "محفظة بنكية": "Bank wallet",
    "فودافون كاش، إنستاباي، محفظة بنكية": "Vodafone Cash, InstaPay, Bank wallet",
    "فودافون كاش، إنستاباي": "Vodafone Cash, InstaPay",
    "شكراً لتعاملكم معنا · الاستبدال خلال ٣ أيام بشرط العلبة": "Thank you for shopping with us · exchange within 3 days in original box",
    "موبايلات وإكسسوارات وصيانة": "Phones, accessories & service",
    "ايفون هوم": "iPhone Home",
    "الأحد": "Sunday", "الاثنين": "Monday", "الثلاثاء": "Tuesday", "الأربعاء": "Wednesday",
    "الخميس": "Thursday", "الجمعة": "Friday", "السبت": "Saturday",
    /* --- toasts --- */
    "تعذر الحفظ على الجهاز": "Could not save on this device",
    "اكتب المبلغ": "Enter the amount", "اكتب اسم الصنف": "Enter the product name"
  };

  var PATTERNS = [
    [/^أهلاً (.+)$/, function (m) { return "Welcome, " + m[1]; }],
    [/^(\d+) متاح$/, function (m) { return m[1] + " in stock"; }],
    [/^(\d+) بدون طباعة$/, function (m) { return m[1] + " unprinted"; }],
    [/^(\d+) صنف · (\d+) قطعة في المخزن$/, function (m) { return m[1] + " products · " + m[2] + " items in stock"; }],
    [/^(\d+) صنف · (\d+) صنف خلص$/, function (m) { return m[1] + " products · " + m[2] + " out of stock"; }],
    [/^(\d+) فاتورة · (\d+) قطعة$/, function (m) { return m[1] + " invoices · " + m[2] + " items"; }],
    [/^(\d+) فاتورة$/, function (m) { return m[1] + " invoices"; }],
    [/^(\d+) حركة$/, function (m) { return m[1] + " transactions"; }],
    [/^(\d+) جهاز في انتظار التسليم$/, function (m) { return m[1] + " devices awaiting pickup"; }],
    [/^(\d+) صنف رصيده قرب يخلص$/, function (m) { return m[1] + " products running low"; }],
    [/^(\d+) صنف خلص من المخزن$/, function (m) { return m[1] + " products out of stock"; }],
    [/^(\d+) جهاز على الكونتر · (\d+) دخلوا النهاردة · (\d+) تم تسليمهم$/, function (m) { return m[1] + " on the counter · " + m[2] + " received today · " + m[3] + " delivered"; }],
    [/^(\d+) جهاز تم تسليمه$/, function (m) { return m[1] + " devices delivered"; }],
    [/^فاتورة #(\d+) · (\d+) صنف$/, function (m) { return "Invoice #" + m[1] + " · " + m[2] + " items"; }],
    [/^فاتورة #(\d+)$/, function (m) { return "Invoice #" + m[1]; }],
    [/^إيصال #(\d+)$/, function (m) { return "Receipt #" + m[1]; }],
    [/^صيانة #(\d+) · (.+)$/, function (m) { return "Service #" + m[1] + " · " + m[2]; }],
    [/^صيانات · صيانة #(\d+) · (.+)$/, function (m) { return "Service income · Service #" + m[1] + " · " + m[2]; }],
    [/^#(\d+) · (.+)$/, function (m) { return "#" + m[1] + " · " + m[2]; }],
    [/^(\d+) ملصق · (.+)$/, function (m) { return m[1] + " labels · " + m[2]; }],
    [/^على الكونتر \((\d+)\)$/, function (m) { return "On counter (" + m[1] + ")"; }],
    [/^تم التسليم \((\d+)\)$/, function (m) { return "Delivered (" + m[1] + ")"; }],
    [/^الكل \((\d+)\)$/, function (m) { return "All (" + m[1] + ")"; }],
    [/^آخر (\d+) يوم · (.+)$/, function (m) { return "Last " + m[1] + " days · " + m[2]; }],
    [/^آخر (\d+) يوم$/, function (m) { return "Last " + m[1] + " days"; }],
    [/^كل الفروع · (.+)$/, function (m) { return "All branches · " + m[1]; }],
    [/^دخلت اليوم: (.+)$/, function (m) { return "Received today: " + m[1]; }],
    [/^خصم: (.+)$/, function (m) { return "Discount: " + m[1]; }],
    [/^مصاريف: (.+)$/, function (m) { return "Expenses: " + m[1]; }],
    [/^كاش · (.+)$/, function (m) { return "Cash · " + m[1]; }],
    [/^(.+) · (\d{1,2}:\d{2}\s?(AM|PM))$/, function (m) { return tr(m[1]) + " · " + m[2]; }],
    [/^النسخة (.+)$/, function (m) { return "Version " + m[1]; }],
    [/^(.+) — (صادر|داخل)$/, function (m) { return tr(m[1]) + " — " + (m[2] === "صادر" ? "Expense" : "Income"); }],
    [/^(\d+) صنف$/, function (m) { return m[1] + " products"; }],
    [/^(\d+) قطعة$/, function (m) { return m[1] + " items"; }],
    [/^(\d+) باركود$/, function (m) { return m[1] + " barcodes"; }],
    [/^تم إضافة الصنف و(\d+) باركود$/, function (m) { return "Product added with " + m[1] + " barcodes"; }],
    [/^تم توليد (\d+) باركود$/, function (m) { return m[1] + " barcodes generated"; }],
    [/^تم حفظ الفاتورة #(\d+) · (.+)$/, function (m) { return "Invoice #" + m[1] + " saved · " + m[2]; }],
    [/^تم تسجيل الجهاز #(\d+)$/, function (m) { return "Device #" + m[1] + " registered"; }],
    [/^تسليم الجهاز #(\d+)$/, function (m) { return "Deliver device #" + m[1]; }],
    [/^طباعة الباركود \((\d+) ملصق\)$/, function (m) { return "Print barcodes (" + m[1] + " labels)"; }],
    [/^توليد باركود — (.+)$/, function (m) { return "Generate barcode — " + m[1]; }],
    [/^بدون رقم · (\d+) قطعة$/, function (m) { return "No phone · " + m[1] + " items"; }],
    [/^العيب: (.+)$/, function (m) { return "Issue: " + m[1]; }],
    [/^(.+) — تقرير المبيعات$/, function (m) { return m[1] + " — Sales report"; }],
    [/^(\d+) × (.+)$/, function (m) { return m[1] + " × " + m[2]; }],
    [/^تم إضافة الصنف$/, function () { return "Product added"; }]
  ];

  function tr(text) {
    if (APP.lang !== "en") return text;
    var t = String(text == null ? "" : text);
    var key = t.trim();
    if (!key) return t;
    if (EN[key]) return t.replace(key, EN[key]);
    for (var i = 0; i < PATTERNS.length; i++) {
      var m = PATTERNS[i][0].exec(key);
      if (m) return t.replace(key, PATTERNS[i][1](m));
    }
    return t;
  }

  /* translate a whole HTML string, leaving tags and user data intact */
  function trHTML(html) {
    if (APP.lang !== "en") return html;
    var tpl = document.createElement("template");
    tpl.innerHTML = html;
    var walker = document.createTreeWalker(tpl.content, NodeFilter.SHOW_TEXT);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var v = node.nodeValue;
      if (!v || !/[\u0600-\u06FF]/.test(v)) return;
      node.nodeValue = tr(v);
    });
    ["placeholder", "title", "aria-label"].forEach(function (attr) {
      tpl.content.querySelectorAll("[" + attr + "]").forEach(function (el) {
        var v = el.getAttribute(attr);
        if (v && /[\u0600-\u06FF]/.test(v)) el.setAttribute(attr, tr(v));
      });
    });
    return tpl.innerHTML;
  }

  APP.tr = tr;
  APP.trHTML = trHTML;
  APP.lang = "ar";

  APP.setLang = function (lang, silent) {
    APP.lang = lang === "en" ? "en" : "ar";
    try { localStorage.setItem(LANG_KEY, APP.lang); } catch (e) {}
    document.documentElement.lang = APP.lang;
    document.documentElement.dir = APP.lang === "en" ? "ltr" : "rtl";
    document.title = APP.lang === "en" ? "iPhone Home · Shop system" : "ايفون هوم · نظام المحل";
    if (!silent) APP.render();
  };

  APP.loadLang = function () {
    var l = "ar";
    try { l = localStorage.getItem(LANG_KEY) || "ar"; } catch (e) {}
    APP.lang = l === "en" ? "en" : "ar";
    document.documentElement.lang = APP.lang;
    document.documentElement.dir = APP.lang === "en" ? "ltr" : "rtl";
    document.title = APP.lang === "en" ? "iPhone Home · Shop system" : "ايفون هوم · نظام المحل";
  };

  APP.langBtn = function () {
    var next = APP.lang === "en" ? "عربي" : "English";
    return '<button class="btn btn-sm" data-lang="1" title="Language">' + (APP.lang === "en" ? "ع" : "EN") + " · " + next + "</button>";
  };
})();
