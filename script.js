/* =====================================================
   LAVO MARKETPLACE - SCRIPT
===================================================== */
const MY_PHONE_NUMBER = "201551050507"; // اكتب رقمك هنا بدون علامة +[cite: 2]

/* DEFAULT PRODUCTS */
const defaultProducts = [
    { id: 1, name: "سماعة رأس لاسلكية", price: 85, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&auto=format&fit=crop&q=80" },
    { id: 2, name: "لوحة مفاتيح ميكانيكية", price: 120, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=700&auto=format&fit=crop&q=80" },
    { id: 3, name: "ماوس جيمنج احترافي", price: 45, image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=700&auto=format&fit=crop&q=80" }
];

/* CART */
let cart = [];

/* HELPERS */
function getElement(id) { return document.getElementById(id); }
function showElement(id) { const element = getElement(id); if (element) { element.classList.add("open"); } }
function hideElement(id) { const element = getElement(id); if (element) { element.classList.remove("open"); } }
function escapeHTML(value) { return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;"); }

/* PRODUCTS STORAGE */
function getStoredProducts() {
    try {
        const saved = localStorage.getItem("lavoProducts");
        if (!saved) { localStorage.setItem("lavoProducts", JSON.stringify(defaultProducts)); return [...defaultProducts]; }
        const products = JSON.parse(saved);
        if (!Array.isArray(products)) { return [...defaultProducts]; }
        return products;
    } catch (error) {
        console.error("Product storage error:", error);
        return [...defaultProducts];
    }
}
function saveProducts(products) { localStorage.setItem("lavoProducts", JSON.stringify(products)); }

/* RENDER PRODUCTS */
function renderProducts() {
    const grid = getElement("products-grid");
    if (!grid) return;
    const products = getStoredProducts();
    grid.innerHTML = "";
    if (products.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:50px;color:#64748b;">لا توجد منتجات حالياً.</div>`;
        return;
    }
    products.forEach(function(product) {
        const card = document.createElement("article");
        card.className = "product-card";
        const image = product.image || "https://via.placeholder.com/500x400?text=Lavo";
        card.innerHTML = `
            <div class="product-actions">
                <button type="button" class="edit-btn" onclick="openEditModal(${Number(product.id)})">تعديل</button>
                <button type="button" class="delete-btn" onclick="deleteProduct(${Number(product.id)})">حذف</button>
            </div>
            <div class="product-image">
                <img src="${escapeHTML(image)}" alt="${escapeHTML(product.name)}" onerror="this.src='https://via.placeholder.com/500x400?text=Lavo'">
            </div>
            <h3>${escapeHTML(product.name)}</h3>
            <div class="product-price">${Number(product.price).toFixed(2)} جم</div>
            <button type="button" class="submit-btn" onclick="addToCart(${Number(product.id)})">إضافة للسلة</button>
        `;
        grid.appendChild(card);
    });
}

/* EDIT PRODUCT */
function openEditModal(productId) {
    const products = getStoredProducts();
    const product = products.find(function(item) { return Number(item.id) === Number(productId); });
    if (!product) { alert("المنتج غير موجود."); return; }
    getElement("editProductId").value = product.id;
    getElement("editProductName").value = product.name;
    getElement("editProductPrice").value = product.price;
    getElement("editProductImage").value = product.image && product.image.startsWith("http") ? product.image : "";
    showElement("editModalOverlay");
    showElement("editProductModal");
}
function closeEditModal() { hideElement("editModalOverlay"); hideElement("editProductModal"); }
function saveProductEdit(event) {
    if (event) event.preventDefault();
    const id = Number(getElement("editProductId").value);
    const name = getElement("editProductName").value.trim();
    const price = Number(getElement("editProductPrice").value);
    const image = getElement("editProductImage").value.trim();
    if (!name || !Number.isFinite(price) || price <= 0) { alert("أدخل بيانات صحيحة."); return; }
    const products = getStoredProducts();
    const updatedProducts = products.map(function(product) {
        if (Number(product.id) === id) { return { ...product, name: name, price: price, image: image || product.image }; }
        return product;
    });
    saveProducts(updatedProducts);
    renderProducts();
    renderUserProducts();
    closeEditModal();
    alert("تم تعديل المنتج بنجاح.");
}

/* DELETE PRODUCT */
function deleteProduct(productId) {
    const confirmed = confirm("هل أنت متأكد من حذف هذا المنتج؟");
    if (!confirmed) return;
    const products = getStoredProducts();
    const updatedProducts = products.filter(function(product) { return Number(product.id) !== Number(productId); });
    saveProducts(updatedProducts);
    renderProducts();
    renderUserProducts();
}

/* CART */
function toggleCart() {
    const sidebar = getElement("cartSidebar");
    const overlay = getElement("cartOverlay");
    if (!sidebar || !overlay) return;
    sidebar.classList.toggle("open");
    overlay.classList.toggle("open");
}
function updateCartCount() {
    const counter = getElement("cart-count");
    if (counter) counter.textContent = cart.length;
}
function addToCart(productId) {
    const products = getStoredProducts();
    const product = products.find(function(item) { return Number(item.id) === Number(productId); });
    if (!product) return;
    cart.push({ id: product.id, name: product.name, price: Number(product.price) });
    updateCartCount();
    updateCartUI();
    const sidebar = getElement("cartSidebar");
    if (sidebar && !sidebar.classList.contains("open")) toggleCart();
}
function updateCartUI() {
    const container = getElement("cartItems");
    const totalElement = getElement("cartTotal");
    if (!container) return;
    container.innerHTML = "";
    let total = 0;
    if (cart.length === 0) {
        container.innerHTML = `<p style="text-align:center;color:#64748b;padding:30px 10px;">السلة فارغة حالياً.</p>`;
    } else {
        cart.forEach(function(item, index) {
            total += Number(item.price);
            const row = document.createElement("div");
            row.className = "cart-item";
            row.innerHTML = `
                <div class="cart-item-info">
                    <span class="cart-item-name">${escapeHTML(item.name)}</span>
                    <span class="cart-item-price">${Number(item.price).toFixed(2)} جم</span>
                </div>
                <button type="button" class="remove-cart" onclick="removeFromCart(${index})">حذف</button>
            `;
            container.appendChild(row);
        });
    }
    if (totalElement) totalElement.textContent = total.toFixed(2) + " جم";
}
function removeFromCart(index) {
    if (index < 0 || index >= cart.length) return;
    cart.splice(index, 1);
    updateCartCount();
    updateCartUI();
}

/* CHECKOUT & WHATSAPP INTEGRATION */
function checkout() {
    if (cart.length === 0) { 
        alert("السلة فارغة. أضف منتجات أولاً."); 
        return; 
    }
    const sidebar = getElement("cartSidebar");
    const overlay = getElement("cartOverlay");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("open");

    showElement("checkoutOverlay");
    showElement("checkoutModal");
}

function closeCheckoutModal() {
    hideElement("checkoutOverlay");
    hideElement("checkoutModal");
}

function processWhatsAppCheckout(event) {
    event.preventDefault();

    const name = getElement("custName").value.trim();
    const phone = getElement("primary-phone").value.trim();
    const address = getElement("custAddress").value.trim();

    if (!name || !phone || !address) {
        alert("يرجى إكمال جميع بيانات التوصيل.");
        return;
    }

    let total = 0;
    let itemsText = "";
    cart.forEach(function(item, index) {
        total += Number(item.price);
        itemsText += `${index + 1}. ${item.name} - (${Number(item.price).toFixed(2)} جم)\n`;
    });

    const message = 
`🛒 *طلب جديد من متجر Salam Tech*

👤 بيانات العميل:
• الاسم: ${name}
• الهاتف: ${phone}
• العنوان: ${address}

📦 *المنتجات المطلوبة:*
${itemsText}
💰 *الإجمالي:* ${total.toFixed(2)} جم`;

    const whatsappUrl = `https://api.whatsapp.com/send?phone=${MY_PHONE_NUMBER}&text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");

    cart = [];
    updateCartCount();
    updateCartUI();
    closeCheckoutModal();
    getElement("checkoutForm").reset();
}

/* USERS */
function getUsers() {
    try { return JSON.parse(localStorage.getItem("lavoUsers")) || []; } catch { return []; }
}
function saveUsers(users) { localStorage.setItem("lavoUsers", JSON.stringify(users)); }
function getCurrentUser() {
    try { return JSON.parse(localStorage.getItem("lavoCurrentUser")); } catch { return null; }
}
function setCurrentUser(user) {
    if (user) { localStorage.setItem("lavoCurrentUser", JSON.stringify(user)); }
    else { localStorage.removeItem("lavoCurrentUser"); }
    updateAuthUI();
}

/* AUTH MODAL */
function openAuthModal() {
    const user = getCurrentUser();
    if (user) { toggleProfileSection(); return; }
    showElement("authOverlay");
    showElement("authModal");
    switchAuthTab("login");
}
function closeAuthModal() { hideElement("authOverlay"); hideElement("authModal"); }
function switchAuthTab(tab) {
    const loginForm = getElement("loginForm");
    const registerForm = getElement("registerForm");
    const loginTab = getElement("tabLogin");
    const registerTab = getElement("tabRegister");
    if (!loginForm || !registerForm) return;
    if (tab === "login") {
        loginForm.classList.remove("hidden");
        registerForm.classList.add("hidden");
        loginTab.classList.add("active");
        registerTab.classList.remove("active");
    } else {
        loginForm.classList.add("hidden");
        registerForm.classList.remove("hidden");
        loginTab.classList.remove("active");
        registerTab.classList.add("active");
    }
}

/* LOGIN */
function loginUser(event) {
    event.preventDefault();
    const email = getElement("loginEmail").value.trim().toLowerCase();
    const password = getElement("loginPass").value;
    const users = getUsers();
    const user = users.find(function(item) { return item.email === email && item.password === password; });
    if (!user) { alert("البريد الإلكتروني أو كلمة المرور غير صحيحة."); return; }
    setCurrentUser(user);
    closeAuthModal();
    alert("أهلاً بك، " + user.name);
}

/* REGISTER */
function registerUser(event) {
    event.preventDefault();
    const name = getElement("regName").value.trim();
    const email = getElement("regEmail").value.trim().toLowerCase();
    const password = getElement("regPass").value;
    if (!name || !email || !password) { alert("املأ جميع البيانات."); return; }
    if (password.length < 6) { alert("كلمة المرور يجب أن تكون 6 أحرف على الأقل."); return; }
    const users = getUsers();
    const exists = users.some(function(user) { return user.email === email; });
    if (exists) { alert("هذا البريد الإلكتروني مسجل بالفعل."); return; }
    const newUser = { id: Date.now(), name: name, email: email, password: password, bio: "" };
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    closeAuthModal();
    alert("تم إنشاء الحساب بنجاح.");
}

/* AUTH UI */
function updateAuthUI() {
    const user = getCurrentUser();
    const authBtn = getElement("authBtn");
    const profileBtn = getElement("profileBtn");
    const vendorBtn = getElement("vendorDashboardBtn");
    if (!authBtn || !profileBtn || !vendorBtn) return;
    if (user) {
        authBtn.classList.add("hidden");
        profileBtn.classList.remove("hidden");
        vendorBtn.classList.remove("hidden");
    } else {
        authBtn.classList.remove("hidden");
        profileBtn.classList.add("hidden");
        vendorBtn.classList.add("hidden");
    }
}

/* ACCOUNT */
function toggleProfileSection() {
    const user = getCurrentUser();
    if (!user) { openAuthModal(); return; }
    const overlay = getElement("accountOverlay");
    const modal = getElement("accountModal");
    if (!overlay || !modal) return;
    const isOpen = modal.classList.contains("open");
    if (isOpen) {
        overlay.classList.remove("open");
        modal.classList.remove("open");
    } else {
        overlay.classList.add("open");
        modal.classList.add("open");
        loadProfileData();
    }
}

/* VENDOR DASHBOARD */
function toggleVendorDashboard() {
    const user = getCurrentUser();
    if (!user) { openAuthModal(); return; }
    const overlay = getElement("vendorOverlay");
    const modal = getElement("vendorModal");
    if (!overlay || !modal) return;
    const isOpen = modal.classList.contains("open");
    if (isOpen) {
        overlay.classList.remove("open");
        modal.classList.remove("open");
    } else {
        overlay.classList.add("open");
        modal.classList.add("open");
        renderUserProducts();
    }
}

/* LOAD PROFILE */
function loadProfileData() {
    const user = getCurrentUser();
    if (!user) return;
    getElement("welcomeUserText").textContent = "أهلاً بك، " + user.name;
    const emailText = getElement("welcomeUserEmail");
    if (emailText) emailText.textContent = user.email || "";
    const avatar = getElement("profileAvatar");
    if (avatar) avatar.textContent = (user.name || "؟").trim().charAt(0).toUpperCase();
    getElement("editName").value = user.name || "";
    getElement("editEmail").value = user.email || "";
    getElement("editBio").value = user.bio || "";
}

/* SAVE PROFILE */
function saveProfile(event) {
    event.preventDefault();
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    const name = getElement("editName").value.trim();
    const email = getElement("editEmail").value.trim().toLowerCase();
    const bio = getElement("editBio").value.trim();
    if (!name || !email) { alert("أدخل الاسم والبريد الإلكتروني."); return; }
    const users = getUsers();
    const emailUsed = users.some(function(user) { return user.email === email && user.id !== currentUser.id; });
    if (emailUsed) { alert("البريد الإلكتروني مستخدم بالفعل."); return; }
    const updatedUser = { ...currentUser, name: name, email: email, bio: bio };
    const updatedUsers = users.map(function(user) {
        if (user.id === currentUser.id) return updatedUser;
        return user;
    });
    saveUsers(updatedUsers);
    setCurrentUser(updatedUser);
    loadProfileData();
    alert("تم حفظ التعديلات.");
}

/* LOGOUT */
function logout() {
    setCurrentUser(null);
    hideElement("accountOverlay");
    hideElement("accountModal");
    hideElement("vendorOverlay");
    hideElement("vendorModal");
    alert("تم تسجيل الخروج.");
}

/* DELETE ACCOUNT */
function deleteMyAccount() {
    const user = getCurrentUser();
    if (!user) return;
    const confirmed = confirm("هل أنت متأكد من حذف حسابك نهائياً؟");
    if (!confirmed) return;
    const users = getUsers();
    const remainingUsers = users.filter(function(item) { return item.id !== user.id; });
    saveUsers(remainingUsers);
    setCurrentUser(null);
    hideElement("accountOverlay");
    hideElement("accountModal");
    hideElement("vendorOverlay");
    hideElement("vendorModal");
    alert("تم حذف الحساب.");
}

/* PRODUCT IMAGE PREVIEW */
function setupProductImagePreview() {
    const input = getElement("pImage");
    const preview = getElement("pImagePreview");
    const placeholder = getElement("dropzonePlaceholder");
    if (!input || !preview || !placeholder) return;
    input.addEventListener("change", function() {
        const file = input.files && input.files[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            alert("الملف المختار ليس صورة.");
            input.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = function(event) {
            preview.src = event.target.result;
            preview.classList.remove("hidden");
            placeholder.classList.add("hidden");
        };
        reader.readAsDataURL(file);
    });
}
function resetProductImagePreview() {
    const preview = getElement("pImagePreview");
    const placeholder = getElement("dropzonePlaceholder");
    if (preview) { preview.src = ""; preview.classList.add("hidden"); }
    if (placeholder) { placeholder.classList.remove("hidden"); }
}

/* ADD PRODUCT */
function setupAddProductForm() {
    const form = getElement("addProductForm");
    if (!form) return;
    form.addEventListener("submit", function(event) {
        event.preventDefault();
        const user = getCurrentUser();
        if (!user) { alert("يجب تسجيل الدخول أولاً."); return; }
        const name = getElement("pName").value.trim();
        const price = Number(getElement("pPrice").value);
        const imageInput = getElement("pImage");
        if (!name || !Number.isFinite(price) || price <= 0) { alert("أدخل اسم المنتج وسعراً صحيحاً."); return; }
        if (!imageInput.files || !imageInput.files[0]) { alert("اختر صورة للمنتج."); return; }
        const file = imageInput.files[0];
        if (!file.type.startsWith("image/")) { alert("الملف المختار ليس صورة."); return; }
        const reader = new FileReader();
        reader.onload = function(event) {
            const products = getStoredProducts();
            products.push({ id: Date.now(), name: name, price: price, image: event.target.result, sellerId: user.id, sellerName: user.name });
            saveProducts(products);
            renderProducts();
            renderUserProducts();
            form.reset();
            resetProductImagePreview();
            alert("تم نشر المنتج بنجاح.");
        };
        reader.onerror = function() { alert("حدث خطأ أثناء قراءة الصورة."); };
        reader.readAsDataURL(file);
    });
}

/* RENDER USER PRODUCTS */
function renderUserProducts() {
    const container = getElement("userProductsList");
    if (!container) return;
    const user = getCurrentUser();
    if (!user) return;
    const products = getStoredProducts();
    const userProducts = products.filter(function(p) { return Number(p.sellerId) === Number(user.id); });
    container.innerHTML = "";
    if (userProducts.length === 0) {
        container.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:#64748b;font-size:14px;padding:15px;">ليس لديك أي منتجات معروضة حالياً.</p>`;
        return;
    }
    userProducts.forEach(function(product) {
        const card = document.createElement("div");
        card.className = "user-product-card";
        const image = product.image || "https://via.placeholder.com/500x400?text=Lavo";
        card.innerHTML = `
            <div class="user-product-image">
                <img src="${escapeHTML(image)}" alt="${escapeHTML(product.name)}" onerror="this.src='https://via.placeholder.com/500x400?text=Lavo'">
            </div>
            <h4>${escapeHTML(product.name)}</h4>
            <div class="user-product-price">${Number(product.price).toFixed(2)} جم</div>
            <div class="user-product-actions">
                <button type="button" class="edit-btn" onclick="openEditModal(${Number(product.id)})">تعديل</button>
                <button type="button" class="delete-btn" onclick="deleteProduct(${Number(product.id)})">حذف</button>
            </div>
        `;
        container.appendChild(card);
    });
}

/* VISITS */
function getVisits() {
    try { return JSON.parse(localStorage.getItem("siteVisitsLog")) || []; } catch { return []; }
}
function saveVisits(visits) { localStorage.setItem("siteVisitsLog", JSON.stringify(visits)); }
function updateVisitCounter() {
    const visits = getVisits();
    if (!sessionStorage.getItem("lavoVisited")) {
        const now = new Date();
        visits.unshift({ id: Date.now(), date: now.toLocaleDateString("ar-EG"), time: now.toLocaleTimeString("ar-EG") });
        saveVisits(visits);
        sessionStorage.setItem("lavoVisited", "true");
    }
    const updatedVisits = getVisits();
    const count = updatedVisits.length;
    const headerCounter = getElement("visitCount");
    const footerCounter = getElement("visitCountFooter");
    if (headerCounter) headerCounter.textContent = count;
    if (footerCounter) footerCounter.textContent = count;
}

/* VISITS MODAL */
function openVisitsModal() {
    renderVisitsLog();
    showElement("visitsOverlay");
    showElement("visitsModal");
}
function closeVisitsModal() { hideElement("visitsOverlay"); hideElement("visitsModal"); }
function renderVisitsLog() {
    const container = getElement("visitsLogContainer");
    if (!container) return;
    const visits = getVisits();
    container.innerHTML = "";
    if (visits.length === 0) {
        container.innerHTML = `<div class="visit-item">لا توجد زيارات مسجلة.</div>`;
        return;
    }
    visits.forEach(function(visit, index) {
        const item = document.createElement("div");
        item.className = "visit-item";
        item.innerHTML = `<strong>زيارة رقم ${index + 1}</strong><br>التاريخ: ${escapeHTML(visit.date)}<br>الوقت: ${escapeHTML(visit.time)}`;
        container.appendChild(item);
    });
}

/* CONTACT FORM TO WHATSAPP */
function setupContactForm() {
    const form = getElement("contactForm");
    if (!form) return;
    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = getElement("contactName").value.trim();
        const phone = getElement("contactPhone").value.trim();
        const message = getElement("contactMessage").value.trim();

        if (!name || !phone || !message) {
            alert("يرجى إكمال جميع الحقول.");
            return;
        }

        const whatsappText = 
`💬 رسالة جديدة من عميل متجر Salam Tech

👤 الاسم: ${name}
📱 رقم الهاتف: ${phone}
✉️ الرسالة: ${message}`;

        const whatsappUrl = `https://api.whatsapp.com/send?phone=${MY_PHONE_NUMBER}&text=${encodeURIComponent(whatsappText)}`;
        window.open(whatsappUrl, "_blank");

        form.reset();
    });
}

/* START */
document.addEventListener("DOMContentLoaded", function() {
    renderProducts();
    updateCartCount();
    updateCartUI();
    updateAuthUI();
    updateVisitCounter();
    setupAddProductForm();
    setupProductImagePreview();
    setupContactForm();

    const loginForm = getElement("loginForm");
    if (loginForm) loginForm.addEventListener("submit", loginUser);

    const registerForm = getElement("registerForm");
    if (registerForm) registerForm.addEventListener("submit", registerUser);
});