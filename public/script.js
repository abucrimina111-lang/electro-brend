/* ═══════════════════════════════════════════
   ELECTRO BREND — Frontend JavaScript
   Server API bilan ishlaydi
   ═══════════════════════════════════════════ */

// ─── Configuration ───
const API_BASE = '/api';
let products = [];
let isAdminLoggedIn = false;
let authToken = null;
let currentEditId = null;

// ═══════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════

document.addEventListener('DOMContentLoaded', async () => {
    initLightning();
    await loadProducts();
    renderProducts();
    renderCategoryFilters();
    initParticles();
    initNavbar();
    initHamburger();
    initScrollAnimations();
    initCounters();
    initAdminButton();
    checkAuthStatus();

    // Show intro and transition
    setTimeout(() => {
        const intro = document.getElementById('intro-screen');
        intro.classList.add('fade-out');
        setTimeout(() => {
            intro.classList.add('hidden');
            document.getElementById('main-site').classList.remove('hidden');
        }, 800);
    }, 3500);
});

// ═══════════════════════════════════════════
// API HELPER
// ═══════════════════════════════════════════

async function apiRequest(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' },
    };

    if (authToken) {
        options.headers['Authorization'] = `Bearer ${authToken}`;
    }

    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Server xatosi');
    }

    return data;
}

// ═══════════════════════════════════════════
// LIGHTNING EFFECT
// ═══════════════════════════════════════════

function initLightning() {
    const canvas = document.getElementById('lightning-canvas');
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function drawLightning(x1, y1, x2, y2, depth) {
        if (depth <= 0) return;
        const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * (depth * 30);
        const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * (depth * 30);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(midX, midY);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = `rgba(0, 200, 255, ${0.2 + depth * 0.1})`;
        ctx.lineWidth = depth * 0.8;
        ctx.shadowColor = '#00d4ff';
        ctx.shadowBlur = 20 + depth * 5;
        ctx.stroke();
        if (Math.random() > 0.6 && depth > 2) {
            const branchX = midX + (Math.random() - 0.5) * 200;
            const branchY = midY + Math.random() * 150;
            drawLightning(midX, midY, branchX, branchY, depth - 2);
        }
        drawLightning(x1, y1, midX, midY, depth - 1);
        drawLightning(midX, midY, x2, y2, depth - 1);
    }

    let lastFlash = 0;
    let nextFlash = 500;

    function animate(time) {
        if (document.getElementById('intro-screen').classList.contains('hidden')) return;
        if (time - lastFlash > nextFlash) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const numBolts = 2 + Math.floor(Math.random() * 3);
            for (let i = 0; i < numBolts; i++) {
                const startX = Math.random() * canvas.width;
                const endX = startX + (Math.random() - 0.5) * 300;
                drawLightning(startX, 0, endX, canvas.height * (0.6 + Math.random() * 0.4), 6);
            }
            ctx.fillStyle = 'rgba(0, 150, 255, 0.03)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            lastFlash = time;
            nextFlash = 200 + Math.random() * 800;
            setTimeout(() => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }, 100 + Math.random() * 100);
        }
        requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
}

// ═══════════════════════════════════════════
// PARTICLES
// ═══════════════════════════════════════════

function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const count = Math.min(80, Math.floor(window.innerWidth / 15));

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 2 + 0.5,
            alpha: Math.random() * 0.5 + 0.1,
        });
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 212, 255, ${p.alpha})`;
            ctx.fill();
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(0, 212, 255, ${0.08 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        });
        requestAnimationFrame(draw);
    }
    draw();
}

// ═══════════════════════════════════════════
// NAVBAR
// ═══════════════════════════════════════════

function initNavbar() {
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 80);
    });
}

function initHamburger() {
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        mobileMenu.classList.toggle('open');
    });
}

function closeMobileMenu() {
    document.getElementById('hamburger').classList.remove('active');
    document.getElementById('mobile-menu').classList.remove('open');
}

// ═══════════════════════════════════════════
// SCROLL ANIMATIONS
// ═══════════════════════════════════════════

function initScrollAnimations() {
    const elements = document.querySelectorAll('.stat-card, .contact-card, .feature-item, .section-header');
    elements.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('visible'), index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    elements.forEach(el => observer.observe(el));
}

// ═══════════════════════════════════════════
// COUNTER ANIMATION
// ═══════════════════════════════════════════

function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element) {
    const target = parseInt(element.dataset.count);
    const duration = 2000;
    const start = performance.now();
    function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = Math.floor(target * eased);
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

// ═══════════════════════════════════════════
// PRODUCTS — SERVER API
// ═══════════════════════════════════════════

async function loadProducts() {
    try {
        products = await apiRequest('/products');
    } catch (e) {
        console.error('Mahsulotlarni yuklashda xato:', e);
        products = [];
        showToast('Mahsulotlarni yuklashda xatolik!', 'error');
    }
}

// ═══════════════════════════════════════════
// RENDER PRODUCTS
// ═══════════════════════════════════════════

function renderProducts(filterCategory = 'all') {
    const grid = document.getElementById('products-grid');
    const noProducts = document.getElementById('no-products');

    const filtered = filterCategory === 'all'
        ? products
        : products.filter(p => p.category === filterCategory);

    if (filtered.length === 0) {
        grid.innerHTML = '';
        noProducts.classList.remove('hidden');
        return;
    }

    noProducts.classList.add('hidden');

    grid.innerHTML = filtered.map((product, index) => {
        const discount = product.oldPrice && product.oldPrice > product.price
            ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

        return `
            <div class="product-card" onclick="openProductDetail('${product.id}')" style="animation-delay: ${index * 0.1}s">
                <div class="product-image-wrapper">
                    ${product.image
                        ? `<img src="${product.image}" alt="${escapeHtml(product.name)}" loading="lazy">`
                        : `<div class="product-image-placeholder">⚡</div>`}
                    ${product.featured ? '<span class="product-badge">Tavsiya</span>' : ''}
                    ${discount > 0 ? `<span class="product-discount">-${discount}%</span>` : ''}
                </div>
                <div class="product-info">
                    <div class="product-category">${escapeHtml(product.category)}</div>
                    <h3 class="product-name">${escapeHtml(product.name)}</h3>
                    ${product.description ? `<p class="product-desc">${escapeHtml(product.description)}</p>` : ''}
                    <div class="product-price-row">
                        <span class="product-price">${formatPrice(product.price)}</span>
                        ${product.oldPrice && product.oldPrice > product.price
                            ? `<span class="product-old-price">${formatPrice(product.oldPrice)}</span>` : ''}
                    </div>
                </div>
            </div>`;
    }).join('');

    setTimeout(() => {
        grid.querySelectorAll('.product-card').forEach(card => {
            card.classList.add('reveal');
            if (card.getBoundingClientRect().top < window.innerHeight) card.classList.add('visible');
        });
    }, 100);
}

function renderCategoryFilters() {
    const container = document.getElementById('category-filter');
    const categories = [...new Set(products.map(p => p.category))].sort();
    container.innerHTML = `
        <button class="filter-btn active" data-category="all" onclick="filterProducts('all', this)">Barchasi</button>
        ${categories.map(cat => `
            <button class="filter-btn" data-category="${escapeHtml(cat)}" onclick="filterProducts('${escapeHtml(cat)}', this)">${escapeHtml(cat)}</button>
        `).join('')}`;
}

function filterProducts(category, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProducts(category);
}

// ═══════════════════════════════════════════
// PRODUCT DETAIL
// ═══════════════════════════════════════════

function openProductDetail(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const body = document.getElementById('product-detail-body');
    const discount = product.oldPrice && product.oldPrice > product.price
        ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

    body.innerHTML = `
        <div class="detail-image">
            ${product.image
                ? `<img src="${product.image}" alt="${escapeHtml(product.name)}">`
                : `<div class="detail-image-placeholder">⚡</div>`}
        </div>
        <div class="detail-body">
            <div class="detail-category">${escapeHtml(product.category)}</div>
            <h2 class="detail-name">${escapeHtml(product.name)}</h2>
            ${product.description ? `<p class="detail-desc">${escapeHtml(product.description)}</p>` : ''}
            <div class="detail-price-row">
                <span class="detail-price">${formatPrice(product.price)}</span>
                ${product.oldPrice && product.oldPrice > product.price
                    ? `<span class="detail-old-price">${formatPrice(product.oldPrice)}</span>` : ''}
                ${discount > 0 ? `<span class="product-discount" style="position:static">-${discount}%</span>` : ''}
            </div>
            <a href="https://t.me/Electro_brend" target="_blank" class="detail-contact-btn">
                ✈️ Buyurtma berish (Telegram)
            </a>
        </div>`;

    document.getElementById('product-detail-modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeProductDetail() {
    document.getElementById('product-detail-modal').classList.add('hidden');
    document.body.style.overflow = '';
}

// ═══════════════════════════════════════════
// ADMIN SYSTEM — SERVER AUTH
// ═══════════════════════════════════════════

function initAdminButton() {
    document.getElementById('admin-btn').addEventListener('click', openAdminLogin);
}

function checkAuthStatus() {
    const token = sessionStorage.getItem('electro_admin_token');
    if (token) {
        authToken = token;
        // Verify token is still valid
        apiRequest('/admin/check').then(() => {
            isAdminLoggedIn = true;
        }).catch(() => {
            authToken = null;
            isAdminLoggedIn = false;
            sessionStorage.removeItem('electro_admin_token');
        });
    }
}

function openAdminLogin() {
    if (isAdminLoggedIn) {
        openAdminPanel();
        return;
    }
    document.getElementById('admin-login-modal').classList.remove('hidden');
    document.getElementById('admin-password').focus();
    document.getElementById('login-error').classList.add('hidden');
    document.body.style.overflow = 'hidden';
}

function closeAdminLogin() {
    document.getElementById('admin-login-modal').classList.add('hidden');
    document.getElementById('admin-login-form').reset();
    document.body.style.overflow = '';
}

async function handleAdminLogin(e) {
    e.preventDefault();
    const password = document.getElementById('admin-password').value;

    try {
        const result = await apiRequest('/admin/login', 'POST', { password });
        authToken = result.token;
        isAdminLoggedIn = true;
        sessionStorage.setItem('electro_admin_token', authToken);
        closeAdminLogin();
        openAdminPanel();
        showToast('Muvaffaqiyatli kirdingiz! ✅', 'success');
    } catch (e) {
        document.getElementById('login-error').classList.remove('hidden');
        document.getElementById('admin-password').value = '';
        document.getElementById('admin-password').focus();
    }
}

function openAdminPanel() {
    if (!isAdminLoggedIn) {
        openAdminLogin();
        return;
    }
    renderAdminProducts();
    document.getElementById('admin-panel').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeAdminPanel() {
    document.getElementById('admin-panel').classList.add('hidden');
    document.body.style.overflow = '';
}

function adminLogout() {
    isAdminLoggedIn = false;
    authToken = null;
    sessionStorage.removeItem('electro_admin_token');
    closeAdminPanel();
    showToast('Tizimdan chiqdingiz', 'success');
}

function renderAdminProducts() {
    const list = document.getElementById('admin-products-list');

    if (products.length === 0) {
        list.innerHTML = `
            <div class="no-products">
                <div class="no-products-icon">📦</div>
                <p>Hozircha mahsulotlar yo'q</p>
                <p class="no-products-hint">"+ Mahsulot qo'shish" tugmasini bosing</p>
            </div>`;
        return;
    }

    list.innerHTML = products.map(p => `
        <div class="admin-product-item">
            <div class="admin-product-img">
                ${p.image ? `<img src="${p.image}" alt="${escapeHtml(p.name)}">` : '⚡'}
            </div>
            <div class="admin-product-info">
                <h4>${escapeHtml(p.name)}</h4>
                <p>${escapeHtml(p.category)} ${p.featured ? '• ⭐ Tavsiya' : ''}</p>
            </div>
            <div class="admin-product-price">${formatPrice(p.price)}</div>
            <div class="admin-product-actions">
                <button class="btn-edit" onclick="editProduct('${p.id}')">✏️ Tahrirlash</button>
                <button class="btn-delete" onclick="deleteProduct('${p.id}')">🗑️ O'chirish</button>
            </div>
        </div>`).join('');
}

// ═══════════════════════════════════════════
// PRODUCT ADD / EDIT — SERVER API
// ═══════════════════════════════════════════

function openAddProduct() {
    currentEditId = null;
    document.getElementById('product-modal-title').textContent = "Mahsulot qo'shish";
    document.getElementById('product-form').reset();
    document.getElementById('product-id').value = '';
    resetImagePreview();
    document.getElementById('product-modal').classList.remove('hidden');
}

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    currentEditId = id;
    document.getElementById('product-modal-title').textContent = 'Mahsulotni tahrirlash';
    document.getElementById('product-id').value = id;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-old-price').value = product.oldPrice || '';
    document.getElementById('product-category').value = product.category;
    document.getElementById('product-desc').value = product.description || '';
    document.getElementById('product-featured').checked = product.featured;

    const preview = document.getElementById('image-preview');
    if (product.image) {
        preview.innerHTML = `<img src="${product.image}" alt="Preview">`;
    } else {
        resetImagePreview();
    }

    document.getElementById('product-modal').classList.remove('hidden');
}

function closeProductModal() {
    document.getElementById('product-modal').classList.add('hidden');
    currentEditId = null;
}

async function handleProductSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('product-name').value.trim();
    const price = parseInt(document.getElementById('product-price').value) || 0;
    const oldPrice = parseInt(document.getElementById('product-old-price').value) || 0;
    const category = document.getElementById('product-category').value.trim();
    const description = document.getElementById('product-desc').value.trim();
    const featured = document.getElementById('product-featured').checked;

    const previewImg = document.querySelector('#image-preview img');
    const image = previewImg ? previewImg.src : '';

    if (!name || !category || price <= 0) {
        showToast("Barcha majburiy maydonlarni to'ldiring!", 'error');
        return;
    }

    const productData = { name, price, oldPrice, category, description, image, featured };

    try {
        if (currentEditId) {
            await apiRequest(`/products/${currentEditId}`, 'PUT', productData);
            showToast('Mahsulot yangilandi! ✅', 'success');
        } else {
            await apiRequest('/products', 'POST', productData);
            showToast("Mahsulot qo'shildi! ✅", 'success');
        }

        await loadProducts();
        renderProducts();
        renderCategoryFilters();
        renderAdminProducts();
        closeProductModal();
    } catch (e) {
        showToast('Xatolik: ' + e.message, 'error');
    }
}

async function deleteProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    if (confirm(`"${product.name}" mahsulotini o'chirishni xohlaysizmi?`)) {
        try {
            await apiRequest(`/products/${id}`, 'DELETE');
            await loadProducts();
            renderProducts();
            renderCategoryFilters();
            renderAdminProducts();
            showToast("Mahsulot o'chirildi!", 'success');
        } catch (e) {
            showToast('Xatolik: ' + e.message, 'error');
        }
    }
}

// ═══════════════════════════════════════════
// IMAGE UPLOAD
// ═══════════════════════════════════════════

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        showToast('Faqat rasm fayllari yuklash mumkin!', 'error');
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        showToast('Rasm hajmi 5MB dan oshmasligi kerak!', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        compressImage(e.target.result, 800, 0.8, (compressedSrc) => {
            document.getElementById('image-preview').innerHTML = `<img src="${compressedSrc}" alt="Preview">`;
        });
    };
    reader.readAsDataURL(file);
}

function compressImage(src, maxWidth, quality, callback) {
    const img = new Image();
    img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
            height = (maxWidth / width) * height;
            width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = src;
}

function resetImagePreview() {
    document.getElementById('image-preview').innerHTML = `
        <div class="upload-placeholder">
            <span class="upload-icon">📷</span>
            <p>Rasm yuklash uchun bosing</p>
            <p class="upload-hint">JPG, PNG, WEBP — max 5MB</p>
        </div>`;
}

// ═══════════════════════════════════════════
// CHANGE PASSWORD — SERVER API
// ═══════════════════════════════════════════

function openChangePassword() {
    document.getElementById('password-modal').classList.remove('hidden');
    document.getElementById('password-form').reset();
    document.getElementById('password-error').classList.add('hidden');
    document.getElementById('password-success').classList.add('hidden');
}

function closeChangePassword() {
    document.getElementById('password-modal').classList.add('hidden');
}

async function handleChangePassword(e) {
    e.preventDefault();

    const currentPassword = document.getElementById('current-pass').value;
    const newPassword = document.getElementById('new-pass').value;
    const confirmPass = document.getElementById('confirm-pass').value;

    const errorEl = document.getElementById('password-error');
    const successEl = document.getElementById('password-success');
    errorEl.classList.add('hidden');
    successEl.classList.add('hidden');

    if (newPassword.length < 4) {
        errorEl.textContent = "Yangi parol kamida 4 ta belgidan iborat bo'lishi kerak!";
        errorEl.classList.remove('hidden');
        return;
    }
    if (newPassword !== confirmPass) {
        errorEl.textContent = 'Yangi parollar mos kelmaydi!';
        errorEl.classList.remove('hidden');
        return;
    }

    try {
        await apiRequest('/admin/change-password', 'POST', { currentPassword, newPassword });
        successEl.classList.remove('hidden');
        showToast("Parol muvaffaqiyatli o'zgartirildi! 🔑", 'success');
        setTimeout(() => closeChangePassword(), 1500);
    } catch (e) {
        errorEl.textContent = e.message;
        errorEl.classList.remove('hidden');
    }
}

// ═══════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════

function formatPrice(price) {
    return new Intl.NumberFormat('uz-UZ').format(price) + " so'm";
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

// ═══════════════════════════════════════════
// SECURITY
// ═══════════════════════════════════════════

// Auto-logout after 30 min inactivity
let inactivityTimer;
function resetInactivity() {
    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
        if (isAdminLoggedIn) {
            adminLogout();
            showToast('Faoliyatsizlik sababli tizimdan chiqarildingiz', 'error');
        }
    }, 30 * 60 * 1000);
}
document.addEventListener('mousemove', resetInactivity);
document.addEventListener('keypress', resetInactivity);
document.addEventListener('click', resetInactivity);
resetInactivity();

if (window.location.hash) {
    const hash = window.location.hash;
    if (hash.includes('<') || hash.includes('>') || hash.includes('javascript:')) {
        window.location.hash = '';
    }
}
