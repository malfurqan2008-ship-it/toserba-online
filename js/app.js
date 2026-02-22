//  GLOBAL STATE
let isAdmin = false;
let loggedInUser = JSON.parse(localStorage.getItem("loggedInUser")) || null;
let cart = [];
let categories = JSON.parse(localStorage.getItem("categories")) || [
  "Elektronik",
  "Pakaian",
  "Makanan",
];
let activeFilter = "Semua";
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let historyFilter = "all";
let products = JSON.parse(localStorage.getItem("products")) || [
  {
    name: "Produk 1",
    price: 100000,
    img: "https://via.placeholder.com/250",
    category: "Elektronik",
  },
  {
    name: "Produk 2",
    price: 150000,
    img: "https://via.placeholder.com/250",
    category: "Pakaian",
  },
  {
    name: "Produk 3",
    price: 200000,
    img: "https://via.placeholder.com/250",
    category: "Makanan",
  },
];

//  TOAST NOTIFICATION
function toast(msg) {
  const t = document.getElementById("toast");
  t.innerText = msg;
  t.style.opacity = 1;
  setTimeout(() => (t.style.opacity = 0), 2000);
}

//  NAVBAR & NAVIGATION
function toggleNav() {
  document.getElementById("navbar").classList.toggle("open");
}

function navTo(id, el) {
  document
    .querySelectorAll(
      "#cart,#login,#admin,#products,#addProduct,#checkoutPage,#history",
    )
    .forEach((s) => (s.style.display = "none"));

  const t = document.getElementById(id);
  t.style.display = "block";
  window.scrollTo({ top: t.offsetTop - 70, behavior: "smooth" });

  if (id === "history") {
    renderHistory();
  }

  if (id === "admin") {
    if (isAdmin) {
      document.getElementById("adminNotLoggedIn").style.display = "none";
      document.getElementById("adminContent").style.display = "block";
      renderCategoryList();
      updateCategorySelect();
      renderAdminProducts();
    } else {
      document.getElementById("adminNotLoggedIn").style.display = "block";
      document.getElementById("adminContent").style.display = "none";
    }
  }

  if (id === "addProduct") {
    updateAddProductCategory();
  }

  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.remove("active"));
  if (el) el.classList.add("active");

  document.getElementById("navbar").classList.remove("open");
}

//  AUTH / LOGIN
function adminLogin() {
  let u = document.getElementById("username").value;
  let p = document.getElementById("password").value;

  if (u === "admin" && p === "123") {
    isAdmin = true;
    showAdminControls();
    toast("Admin berhasil login!");
    setTimeout(function () {
      document.querySelectorAll("nav a")[4].click();
    }, 500);
  } else {
    toast("Username atau password salah!");
  }
}

function showAdminControls() {
  document.querySelectorAll(".admin-only").forEach((btn) => {
    btn.style.display = "inline-block";
  });
  document.getElementById("navAddProduct").style.display = "inline-block";
}

//  USER REGISTRATION & LOGIN
let registeredUsers = JSON.parse(localStorage.getItem("registeredUsers")) || [];

function switchAuthTab(tab) {
  document.getElementById("registerForm").style.display =
    tab === "register" ? "block" : "none";
  document.getElementById("loginForm").style.display =
    tab === "login" ? "block" : "none";
  document
    .getElementById("tabRegister")
    .classList.toggle("active", tab === "register");
  document
    .getElementById("tabLogin")
    .classList.toggle("active", tab === "login");
}

function registerUser() {
  let name = document.getElementById("regName").value.trim();
  let email = document.getElementById("regEmail").value.trim().toLowerCase();
  let pass = document.getElementById("regPassword").value;
  let passConfirm = document.getElementById("regPasswordConfirm").value;
  let phone = document.getElementById("regPhone").value.trim();

  if (!name) return toast("Isi nama lengkap!");
  if (!email) return toast("Isi email!");
  if (!email.includes("@")) return toast("Format email tidak valid!");
  if (!pass) return toast("Isi password!");
  if (pass.length < 6) return toast("Password minimal 6 karakter!");
  if (pass !== passConfirm) return toast("Password tidak cocok!");

  let exists = registeredUsers.find((u) => u.email === email);
  if (exists) return toast("Email sudah terdaftar! Silakan masuk.");

  registeredUsers.push({
    name: name,
    email: email,
    password: pass,
    phone: phone,
  });
  localStorage.setItem("registeredUsers", JSON.stringify(registeredUsers));

  document.getElementById("regName").value = "";
  document.getElementById("regEmail").value = "";
  document.getElementById("regPassword").value = "";
  document.getElementById("regPasswordConfirm").value = "";
  document.getElementById("regPhone").value = "";

  toast("Akun berhasil dibuat! Silakan masuk.");
  switchAuthTab("login");
  document.getElementById("loginEmail").value = email;
}

function userLogin() {
  let email = document.getElementById("loginEmail").value.trim().toLowerCase();
  let pass = document.getElementById("loginPassword").value;

  if (!email) return toast("Masukkan email!");
  if (!pass) return toast("Masukkan password!");

  let user = registeredUsers.find((u) => u.email === email);
  if (!user) return toast("Email belum terdaftar! Daftar dulu.");
  if (user.password !== pass) return toast("Password salah!");

  loggedInUser = {
    name: user.name,
    email: user.email,
    phone: user.phone || "",
  };
  localStorage.setItem("loggedInUser", JSON.stringify(loggedInUser));

  document.getElementById("loginEmail").value = "";
  document.getElementById("loginPassword").value = "";

  updateLoginUI();
  toast("Selamat datang, " + user.name + "!");

  setTimeout(function () {
    navTo("products", document.querySelectorAll("nav a")[0]);
  }, 500);
}

function gmailLogout() {
  loggedInUser = null;
  localStorage.removeItem("loggedInUser");
  updateLoginUI();
  toast("Berhasil logout.");
}

function updateLoginUI() {
  const userView = document.getElementById("loginUserView");
  const loggedView = document.getElementById("loginLoggedInView");
  const navUserInfo = document.getElementById("navUserInfo");

  if (loggedInUser) {
    userView.style.display = "none";
    loggedView.style.display = "block";

    let initial = loggedInUser.name.charAt(0).toUpperCase();
    document.getElementById("userAvatar").textContent = initial;
    document.getElementById("loggedInName").textContent = loggedInUser.name;
    document.getElementById("loggedInEmail").textContent = loggedInUser.email;
    document.getElementById("loggedInPhone").textContent = loggedInUser.phone
      ? loggedInUser.phone
      : "";

    if (navUserInfo) {
      navUserInfo.style.display = "flex";
      navUserInfo.querySelector(".nav-user-avatar").textContent = initial;
      navUserInfo.querySelector(".nav-user-name").textContent =
        loggedInUser.name.split(" ")[0];
    }
  } else {
    userView.style.display = "block";
    loggedView.style.display = "none";
    switchAuthTab("login");

    if (navUserInfo) {
      navUserInfo.style.display = "none";
    }
  }
}

//  CART / KERANJANG
function addToCart(n, p) {
  cart.push({ name: n, price: p });
  updateCart();
  toast("Produk ditambahkan!");
  saveCart();
}

function updateCart() {
  let list = document.getElementById("cart-list");
  let total = document.getElementById("total");
  list.innerHTML = "";
  let sum = 0;

  cart.forEach((i) => {
    list.innerHTML += `<li>${i.name} - Rp${i.price.toLocaleString("id-ID")}</li>`;
    sum += i.price;
  });

  total.textContent = sum.toLocaleString("id-ID");
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function loadCart() {
  let data = localStorage.getItem("cart");
  if (data) {
    cart = JSON.parse(data);
    updateCart();
  }
}

function checkout() {
  if (cart.length === 0) return toast("Keranjang kosong!");
  toast("Checkout berhasil!");
  cart = [];
  saveCart();
  updateCart();
}

//  CHECKOUT & PAYMENT
let selectedPayment = "";
let selectedPaymentSub = "";

function goToCheckout() {
  if (cart.length === 0) return toast("Keranjang kosong!");

  selectedPayment = "";
  selectedPaymentSub = "";

  renderOrderSummary();
  resetPaymentUI();

  document
    .querySelectorAll(
      "#cart,#login,#admin,#products,#addProduct,#checkoutPage,#history",
    )
    .forEach((s) => (s.style.display = "none"));
  document.getElementById("checkoutPage").style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (loggedInUser) {
    document.getElementById("buyerName").value = loggedInUser.name;
    if (loggedInUser.phone) {
      document.getElementById("buyerPhone").value = loggedInUser.phone;
    }
  }

  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.remove("active"));
}

function renderOrderSummary() {
  const box = document.getElementById("orderItems");
  const totalEl = document.getElementById("orderTotal");
  let html = "";
  let sum = 0;

  cart.forEach((item) => {
    html +=
      '<div class="order-item"><span>' +
      item.name +
      "</span><span>Rp" +
      item.price.toLocaleString("id-ID") +
      "</span></div>";
    sum += item.price;
  });

  box.innerHTML = html;
  totalEl.textContent = sum.toLocaleString("id-ID");
}

function resetPaymentUI() {
  document
    .querySelectorAll(".payment-option")
    .forEach((o) => o.classList.remove("selected"));
  document.querySelectorAll(".payment-detail").forEach((d) => {
    d.classList.remove("visible");
    d.style.display = "none";
  });
  document
    .querySelectorAll(".bank-option, .ewallet-option")
    .forEach((o) => o.classList.remove("selected"));

  const btn = document.getElementById("btnPay");
  btn.disabled = true;
  btn.textContent = "Pilih metode pembayaran dulu";
}

function selectPayment(method) {
  selectedPayment = method;
  selectedPaymentSub = "";

  document
    .querySelectorAll(".payment-option")
    .forEach((o) => o.classList.remove("selected"));
  const selected = document.querySelector(
    '.payment-option input[value="' + method + '"]',
  );
  if (selected) {
    selected.checked = true;
    selected.closest(".payment-option").classList.add("selected");
  }

  document.querySelectorAll(".payment-detail").forEach((d) => {
    d.classList.remove("visible");
    d.style.display = "none";
  });
  const detail = document.getElementById("detail-" + method);
  if (detail) {
    detail.style.display = "block";
    detail.classList.add("visible");
  }

  document
    .querySelectorAll(".bank-option, .ewallet-option")
    .forEach((o) => o.classList.remove("selected"));

  const btn = document.getElementById("btnPay");
  if (method === "cod" || method === "qris") {
    btn.disabled = false;
    btn.textContent =
      method === "cod" ? "Konfirmasi Pesanan (COD)" : "Bayar dengan QRIS";
  } else {
    btn.disabled = true;
    btn.textContent =
      method === "bank" ? "Pilih bank tujuan dulu" : "Pilih e-wallet dulu";
  }
}

function selectBank(el) {
  document
    .querySelectorAll(".bank-option")
    .forEach((o) => o.classList.remove("selected"));
  el.classList.add("selected");
  el.querySelector("input").checked = true;
  selectedPaymentSub = el.querySelector("input").value;

  const btn = document.getElementById("btnPay");
  btn.disabled = false;
  btn.textContent = "Bayar via Transfer " + selectedPaymentSub;
}

function selectEwallet(el) {
  document
    .querySelectorAll(".ewallet-option")
    .forEach((o) => o.classList.remove("selected"));
  el.classList.add("selected");
  el.querySelector("input").checked = true;
  selectedPaymentSub = el.querySelector("input").value;

  const btn = document.getElementById("btnPay");
  btn.disabled = false;
  btn.textContent = "Bayar via " + selectedPaymentSub;
}

function processPayment() {
  let name = document.getElementById("buyerName").value.trim();
  let phone = document.getElementById("buyerPhone").value.trim();
  let address = document.getElementById("buyerAddress").value.trim();

  if (!name) return toast("Isi nama lengkap!");
  if (!phone) return toast("Isi nomor HP!");
  if (!address) return toast("Isi alamat pengiriman!");
  if (!selectedPayment) return toast("Pilih metode pembayaran!");

  let sum = 0;
  cart.forEach((i) => (sum += i.price));

  let methodLabel = "";
  if (selectedPayment === "bank")
    methodLabel = "Transfer Bank " + selectedPaymentSub;
  else if (selectedPayment === "ewallet") methodLabel = selectedPaymentSub;
  else if (selectedPayment === "qris") methodLabel = "QRIS";
  else if (selectedPayment === "cod") methodLabel = "COD (Bayar di Tempat)";

  let msg =
    "Pesanan atas nama <b>" +
    name +
    "</b> sebesar <b>Rp" +
    sum.toLocaleString("id-ID") +
    "</b> via <b>" +
    methodLabel +
    "</b> sedang diproses.<br><br>";

  if (selectedPayment === "bank") {
    msg +=
      "Silakan transfer ke rekening <b>" +
      selectedPaymentSub +
      "</b> sesuai nominal.";
  } else if (selectedPayment === "ewallet") {
    msg +=
      "Pembayaran via <b>" +
      selectedPaymentSub +
      "</b> akan dikonfirmasi otomatis.";
  } else if (selectedPayment === "qris") {
    msg += "Scan QR Code yang tersedia untuk menyelesaikan pembayaran.";
  } else {
    msg +=
      "Siapkan uang pas <b>Rp" +
      sum.toLocaleString("id-ID") +
      "</b> saat kurir tiba.";
  }

  document.getElementById("paymentSuccessMsg").innerHTML = msg;
  document.getElementById("paymentSuccessModal").classList.add("show");

  let trx = {
    id: "TRX-" + Date.now(),
    date: new Date().toLocaleString("id-ID"),
    buyer: { name: name, phone: phone, address: address },
    items: cart.map((i) => ({ name: i.name, price: i.price })),
    total: sum,
    method: methodLabel,
    status: selectedPayment === "cod" ? "pending" : "success",
  };
  transactions.unshift(trx);
  saveTransactions();

  cart = [];
  saveCart();
  updateCart();

  document.getElementById("buyerName").value = "";
  document.getElementById("buyerPhone").value = "";
  document.getElementById("buyerAddress").value = "";
}

function closePaymentModal() {
  document.getElementById("paymentSuccessModal").classList.remove("show");
  navTo("products", document.querySelectorAll("nav a")[0]);
}

//  CATEGORIES
function saveCategories() {
  localStorage.setItem("categories", JSON.stringify(categories));
}

function addCategory() {
  if (!isAdmin) return toast("Hanya admin!");
  let name = document.getElementById("newCategory").value.trim();
  if (!name) return toast("Nama jenis tidak boleh kosong!");
  if (categories.includes(name)) return toast("Jenis sudah ada!");

  categories.push(name);
  saveCategories();
  renderCategoryFilter();
  renderCategoryList();
  updateCategorySelect();
  document.getElementById("newCategory").value = "";
  toast("Jenis produk '" + name + "' ditambahkan!");
}

function deleteCategory(i) {
  if (!isAdmin) return toast("Hanya admin!");
  let removed = categories.splice(i, 1)[0];
  saveCategories();
  renderCategoryFilter();
  renderCategoryList();
  updateCategorySelect();
  toast("Jenis '" + removed + "' dihapus!");
}

function renderCategoryFilter() {
  const box = document.getElementById("categoryFilter");
  let html =
    '<button class="' +
    (activeFilter === "Semua" ? "active" : "") +
    '" onclick="filterByCategory(\'Semua\')">Semua</button>';
  categories.forEach((c) => {
    html +=
      '<button class="' +
      (activeFilter === c ? "active" : "") +
      '" onclick="filterByCategory(\'' +
      c +
      "')\">" +
      c +
      "</button>";
  });
  box.innerHTML = html;
}

function renderCategoryList() {
  const box = document.getElementById("categoryList");
  if (!box) return;
  if (categories.length === 0) {
    box.innerHTML = '<p style="color:#888;">Belum ada jenis produk.</p>';
    return;
  }
  let html = "";
  categories.forEach((c, i) => {
    html +=
      '<div class="category-list-item"><span>' +
      c +
      '</span><button class="admin-btn danger" style="padding:4px 10px;font-size:12px;margin:0;" onclick="deleteCategory(' +
      i +
      ')">Hapus</button></div>';
  });
  box.innerHTML = html;
}

function updateCategorySelect() {
  const sel = document.getElementById("newCategorySelect");
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Pilih Jenis Produk --</option>';
  categories.forEach((c) => {
    sel.innerHTML += '<option value="' + c + '">' + c + "</option>";
  });
}

function updateAddProductCategory() {
  const sel = document.getElementById("apCategory");
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Pilih Jenis --</option>';
  categories.forEach((c) => {
    sel.innerHTML += '<option value="' + c + '">' + c + "</option>";
  });
}

function filterByCategory(cat) {
  activeFilter = cat;
  renderProducts();
  renderCategoryFilter();
}

//  PRODUCTS
function saveProducts() {
  localStorage.setItem("products", JSON.stringify(products));
}

function renderProducts() {
  const list = document.querySelector(".product-list");
  list.innerHTML = "";

  let filtered =
    activeFilter === "Semua"
      ? products
      : products.filter((p) => p.category === activeFilter);

  if (filtered.length === 0) {
    list.innerHTML =
      '<p style="text-align:center;color:#888;grid-column:1/-1;">Tidak ada produk di jenis ini.</p>';
  }

  filtered.forEach((p) => {
    let index = products.indexOf(p);
    let descHtml = p.desc
      ? '<p style="font-size:13px;color:#666;">' + p.desc + "</p>"
      : "";
    list.innerHTML += `
            <div class="product">
                <img src="${p.img}">
                <span class="category-tag">${p.category || "Umum"}</span>
                <h3>${p.name}</h3>
                ${descHtml}
                <p>Harga: Rp${p.price.toLocaleString("id-ID")}</p>
                <button onclick="addToCart('${p.name}',${p.price})">
                    Tambah ke Keranjang
                </button>
                <button class="admin-only" style="display:none; background:#ffa500;"
                        onclick="editProduct(${index})">Edit</button>
                <button class="admin-only" style="display:none; background:#d9534f;"
                        onclick="deleteProduct(${index})">Hapus</button>
            </div>
        `;
  });

  if (isAdmin) showAdminControls();
}

function deleteProduct(i) {
  products.splice(i, 1);
  saveProducts();
  renderProducts();
  renderAdminProducts();
  toast("Produk dihapus admin.");
}

function editProduct(i) {
  let newName = prompt("Nama produk baru:", products[i].name);
  let newPrice = prompt("Harga baru:", products[i].price);
  let newCat = prompt(
    "Jenis produk:\n(" + categories.join(", ") + ")",
    products[i].category || "",
  );

  if (newName && newPrice) {
    products[i].name = newName;
    products[i].price = parseInt(newPrice);
    if (newCat) products[i].category = newCat;
    saveProducts();
    renderProducts();
    renderAdminProducts();
    toast("Produk berhasil diedit admin.");
  }
}

function addProduct() {
  if (!isAdmin) return toast("Hanya admin!");

  let n = document.getElementById("newName").value;
  let p = document.getElementById("newPrice").value;
  let cat = document.getElementById("newCategorySelect").value;
  let img =
    document.getElementById("newImg").value ||
    "https://via.placeholder.com/250";

  if (n === "" || p === "") return toast("Isi nama dan harga!");
  if (cat === "") return toast("Pilih jenis produk!");

  products.push({ name: n, price: parseInt(p), img: img, category: cat });
  saveProducts();
  renderProducts();
  renderAdminProducts();

  document.getElementById("newName").value = "";
  document.getElementById("newPrice").value = "";
  document.getElementById("newCategorySelect").value = "";
  document.getElementById("newImg").value = "";

  toast("Produk '" + n + "' ditambahkan!");
}

function submitNewProduct() {
  if (!isAdmin) return toast("Hanya admin!");

  let n = document.getElementById("apName").value.trim();
  let p = document.getElementById("apPrice").value;
  let cat = document.getElementById("apCategory").value;
  let desc = document.getElementById("apDesc").value.trim();
  let img =
    document.getElementById("apImg").value.trim() ||
    "https://via.placeholder.com/250";

  if (!n) return toast("Isi nama produk!");
  if (!p || parseInt(p) <= 0) return toast("Isi harga yang valid!");
  if (!cat) return toast("Pilih jenis produk!");

  products.push({
    name: n,
    price: parseInt(p),
    img: img,
    category: cat,
    desc: desc,
  });
  saveProducts();
  renderProducts();

  document.getElementById("apName").value = "";
  document.getElementById("apPrice").value = "";
  document.getElementById("apCategory").value = "";
  document.getElementById("apDesc").value = "";
  document.getElementById("apImg").value = "";

  toast("Produk '" + n + "' berhasil ditambahkan!");
  setTimeout(function () {
    navTo("products", document.querySelectorAll("nav a")[0]);
  }, 1000);
}

function renderAdminProducts() {
  let box = document.getElementById("adminProducts");
  if (!box) return;
  if (products.length === 0) {
    box.innerHTML = '<p style="color:#888;">Belum ada produk.</p>';
    return;
  }
  box.innerHTML = "";
  products.forEach((p, i) => {
    box.innerHTML += `
            <div class="category-list-item" style="flex-wrap:wrap;">
                <div>
                    <b>${p.name}</b>
                    <span class="category-tag">${p.category || "Umum"}</span><br>
                    <small>Rp${p.price.toLocaleString("id-ID")}</small>
                </div>
                <div style="display:flex;gap:6px;">
                    <button class="admin-btn primary" style="padding:4px 10px;font-size:12px;margin:0;" onclick="editProduct(${i})">Edit</button>
                    <button class="admin-btn danger" style="padding:4px 10px;font-size:12px;margin:0;" onclick="deleteProduct(${i})">Hapus</button>
                </div>
            </div>
        `;
  });
}

//  TRANSACTION HISTORY
function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function renderHistory() {
  const box = document.getElementById("historyList");
  let filtered = transactions;

  if (historyFilter === "success") {
    filtered = transactions.filter((t) => t.status === "success");
  } else if (historyFilter === "pending") {
    filtered = transactions.filter((t) => t.status === "pending");
  }

  if (filtered.length === 0) {
    box.innerHTML =
      '<div class="history-empty"><span>&#128230;</span>Belum ada transaksi' +
      (historyFilter !== "all" ? " dengan status ini." : ".") +
      '<br><small style="color:#bbb;">Transaksi akan muncul setelah checkout.</small></div>';
    return;
  }

  let html = "";
  filtered.forEach((trx, i) => {
    let statusClass = trx.status === "success" ? "success" : "pending";
    let statusLabel = trx.status === "success" ? "Berhasil" : "Menunggu";

    let itemsHtml = "";
    trx.items.forEach((item) => {
      itemsHtml +=
        '<div class="trx-item-row"><span>' +
        item.name +
        "</span><span>Rp" +
        item.price.toLocaleString("id-ID") +
        "</span></div>";
    });

    html +=
      '<div class="trx-card">' +
      '<div class="trx-header">' +
      '<div><span class="trx-id">' +
      trx.id +
      '</span><br><span class="trx-date">' +
      trx.date +
      "</span></div>" +
      '<span class="trx-status ' +
      statusClass +
      '">' +
      statusLabel +
      "</span>" +
      "</div>" +
      '<div class="trx-buyer">&#128100; ' +
      trx.buyer.name +
      " &middot; " +
      trx.buyer.phone +
      "</div>" +
      '<div class="trx-items">' +
      itemsHtml +
      "</div>" +
      '<div class="trx-footer">' +
      '<span class="trx-total">Rp' +
      trx.total.toLocaleString("id-ID") +
      "</span>" +
      '<span class="trx-method">' +
      trx.method +
      "</span>" +
      (trx.status === "pending"
        ? '<button class="admin-btn success" style="padding:4px 12px;font-size:12px;margin:0;" onclick="confirmTransaction(' +
          i +
          ')">Konfirmasi</button>'
        : "") +
      "</div>" +
      "</div>";
  });

  box.innerHTML = html;
}

function filterHistory(filter, el) {
  historyFilter = filter;
  document
    .querySelectorAll(".history-filter button")
    .forEach((b) => b.classList.remove("active"));
  if (el) el.classList.add("active");
  renderHistory();
}

function confirmTransaction(i) {
  transactions[i].status = "success";
  saveTransactions();
  renderHistory();
  toast("Transaksi " + transactions[i].id + " dikonfirmasi!");
}

//  EXPORT & IMPORT DATA
function exportData() {
  var data = {
    products: products,
    categories: categories,
    transactions: transactions,
    cart: cart,
    registeredUsers: registeredUsers,
    loggedInUser: loggedInUser,
    exportDate: new Date().toLocaleString("id-ID"),
  };

  var json = JSON.stringify(data, null, 2);
  var blob = new Blob([json], { type: "application/json" });
  var url = URL.createObjectURL(blob);

  var a = document.createElement("a");
  a.href = url;
  a.download =
    "toserba-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  toast("Data berhasil di-export!");
}

function importData(event) {
  var file = event.target.files[0];
  if (!file) return;

  var reader = new FileReader();
  reader.onload = function (e) {
    try {
      var data = JSON.parse(e.target.result);

      if (!data.products || !data.categories) {
        toast("File tidak valid! Pastikan file dari Export.");
        return;
      }

      if (!confirm("Import akan menimpa semua data saat ini.\nLanjutkan?"))
        return;

      products = data.products || [];
      categories = data.categories || [];
      transactions = data.transactions || [];
      cart = data.cart || [];
      registeredUsers = data.registeredUsers || [];

      if (data.loggedInUser) {
        loggedInUser = data.loggedInUser;
        localStorage.setItem("loggedInUser", JSON.stringify(loggedInUser));
      }

      saveProducts();
      saveCategories();
      saveTransactions();
      saveCart();
      localStorage.setItem("registeredUsers", JSON.stringify(registeredUsers));

      updateCart();
      renderProducts();
      renderCategoryFilter();
      renderCategoryList();
      updateCategorySelect();
      renderAdminProducts();
      updateLoginUI();

      toast("Data berhasil di-import! (" + data.exportDate + ")");
    } catch (err) {
      toast("Gagal membaca file! Pastikan format JSON benar.");
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

//  INIT ON PAGE LOAD
document.addEventListener("DOMContentLoaded", function () {
  loadCart();
  renderProducts();
  renderCategoryFilter();
  updateLoginUI();
});
