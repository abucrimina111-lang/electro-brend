/* ═══════════════════════════════════════════
   ELECTRO BREND — Backend Server
   Express + JSON File Storage + JWT Auth
   ═══════════════════════════════════════════ */

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'electro-brend-xavfsiz-kalit-2026-!@#';

// ─── Data File Paths ───
const DATA_DIR = path.join(__dirname, 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

// ─── Initialize data directory ───
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ─── Helper: Read/Write JSON ───
function readJSON(filePath, defaultValue) {
    try {
        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) {
        console.error(`Xato: ${filePath} o'qishda muammo:`, e.message);
    }
    // Create file with default value if it doesn't exist
    writeJSON(filePath, defaultValue);
    return defaultValue;
}

function writeJSON(filePath, data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {
        console.error(`Xato: ${filePath} yozishda muammo:`, e.message);
    }
}

// ─── Initialize default data ───
function getDefaultProducts() {
    return [
        {
            id: 'prod_default_1',
            name: 'LED Lampochka 12W',
            price: 15000,
            oldPrice: 20000,
            category: 'Lampochkalar',
            description: "Yuqori sifatli LED lampochka, 12 vatt, oq rang, 6500K. Uzoq muddat xizmat qiladi.",
            image: '',
            featured: true,
            createdAt: Date.now(),
        },
        {
            id: 'prod_default_2',
            name: 'Elektr rozetka 2-portli',
            price: 25000,
            oldPrice: 0,
            category: 'Rozetkalar',
            description: 'Sifatli plastik korpusli 2 portli elektr rozetka. Xavfsizlik himoyasi bilan.',
            image: '',
            featured: false,
            createdAt: Date.now(),
        },
        {
            id: 'prod_default_3',
            name: 'Elektr kabel 2.5mm (1m)',
            price: 8000,
            oldPrice: 10000,
            category: 'Kabellar',
            description: 'Mis simli elektr kabel, 2.5mm kesimi. 1 metrdan sotiladi.',
            image: '',
            featured: true,
            createdAt: Date.now(),
        },
        {
            id: 'prod_default_4',
            name: 'Lyustra 5 shoxli',
            price: 350000,
            oldPrice: 450000,
            category: 'Lyustralar',
            description: "Zamonaviy dizaynli 5 shoxli lyustra. Har qanday xonaga mos.",
            image: '',
            featured: true,
            createdAt: Date.now(),
        },
        {
            id: 'prod_default_5',
            name: "Avtomatik o'chirish kaliti 16A",
            price: 35000,
            oldPrice: 0,
            category: 'Kalitlar',
            description: 'Sifatli avtomatik kalit, 16 Amper, bir fazali. Xavfsizlik uchun.',
            image: '',
            featured: false,
            createdAt: Date.now(),
        },
        {
            id: 'prod_default_6',
            name: 'Elektr lenta LED (5m)',
            price: 65000,
            oldPrice: 80000,
            category: 'LED Lentalar',
            description: '5 metrlik LED lenta, pultli, 16 rangda ishlaydi. Dekorativ yoritish uchun.',
            image: '',
            featured: true,
            createdAt: Date.now(),
        },
    ];
}

// Initialize config if not exists
if (!fs.existsSync(CONFIG_FILE)) {
    writeJSON(CONFIG_FILE, { password: 'electro2026' });
}

// Initialize products if not exists
if (!fs.existsSync(PRODUCTS_FILE)) {
    writeJSON(PRODUCTS_FILE, getDefaultProducts());
}

// ═══════════════════════════════════════════
// MIDDLEWARE
// ═══════════════════════════════════════════

app.use(cors());
app.use(express.json({ limit: '15mb' })); // Large limit for base64 images
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Request logging
app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
        console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`);
    }
    next();
});

// ─── Auth Middleware ───
function requireAdmin(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Kirish uchun token kerak' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.admin = decoded;
        next();
    } catch (e) {
        return res.status(401).json({ error: 'Token yaroqsiz yoki muddati tugagan' });
    }
}

// ═══════════════════════════════════════════
// API ROUTES
// ═══════════════════════════════════════════

// ─── PUBLIC: Get all products ───
app.get('/api/products', (req, res) => {
    const products = readJSON(PRODUCTS_FILE, []);
    res.json(products);
});

// ─── PUBLIC: Get single product ───
app.get('/api/products/:id', (req, res) => {
    const products = readJSON(PRODUCTS_FILE, []);
    const product = products.find(p => p.id === req.params.id);
    if (!product) {
        return res.status(404).json({ error: 'Mahsulot topilmadi' });
    }
    res.json(product);
});

// ─── ADMIN: Login ───
app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;

    if (!password) {
        return res.status(400).json({ error: 'Parol kiritilmagan' });
    }

    const config = readJSON(CONFIG_FILE, { password: 'electro2026' });

    if (password === config.password) {
        const token = jwt.sign(
            { role: 'admin', iat: Math.floor(Date.now() / 1000) },
            JWT_SECRET,
            { expiresIn: '2h' }
        );
        res.json({ token, message: "Muvaffaqiyatli kirdingiz!" });
    } else {
        res.status(401).json({ error: "Noto'g'ri parol!" });
    }
});

// ─── ADMIN: Add product ───
app.post('/api/products', requireAdmin, (req, res) => {
    const { name, price, oldPrice, category, description, image, featured } = req.body;

    if (!name || !category || !price || price <= 0) {
        return res.status(400).json({ error: "Nom, kategoriya va narx majburiy!" });
    }

    const products = readJSON(PRODUCTS_FILE, []);

    const newProduct = {
        id: 'prod_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 6),
        name: String(name).trim(),
        price: Number(price),
        oldPrice: Number(oldPrice) || 0,
        category: String(category).trim(),
        description: description ? String(description).trim() : '',
        image: image || '',
        featured: Boolean(featured),
        createdAt: Date.now(),
    };

    products.push(newProduct);
    writeJSON(PRODUCTS_FILE, products);

    console.log(`✅ Mahsulot qo'shildi: ${newProduct.name}`);
    res.status(201).json(newProduct);
});

// ─── ADMIN: Update product ───
app.put('/api/products/:id', requireAdmin, (req, res) => {
    const products = readJSON(PRODUCTS_FILE, []);
    const index = products.findIndex(p => p.id === req.params.id);

    if (index === -1) {
        return res.status(404).json({ error: 'Mahsulot topilmadi' });
    }

    const { name, price, oldPrice, category, description, image, featured } = req.body;

    products[index] = {
        ...products[index],
        name: name ? String(name).trim() : products[index].name,
        price: price ? Number(price) : products[index].price,
        oldPrice: oldPrice !== undefined ? Number(oldPrice) : products[index].oldPrice,
        category: category ? String(category).trim() : products[index].category,
        description: description !== undefined ? String(description).trim() : products[index].description,
        image: image !== undefined ? image : products[index].image,
        featured: featured !== undefined ? Boolean(featured) : products[index].featured,
        updatedAt: Date.now(),
    };

    writeJSON(PRODUCTS_FILE, products);

    console.log(`✏️ Mahsulot yangilandi: ${products[index].name}`);
    res.json(products[index]);
});

// ─── ADMIN: Delete product ───
app.delete('/api/products/:id', requireAdmin, (req, res) => {
    let products = readJSON(PRODUCTS_FILE, []);
    const product = products.find(p => p.id === req.params.id);

    if (!product) {
        return res.status(404).json({ error: 'Mahsulot topilmadi' });
    }

    products = products.filter(p => p.id !== req.params.id);
    writeJSON(PRODUCTS_FILE, products);

    console.log(`🗑️ Mahsulot o'chirildi: ${product.name}`);
    res.json({ success: true, message: "Mahsulot o'chirildi" });
});

// ─── ADMIN: Change password ───
app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Joriy va yangi parol kerak' });
    }

    if (newPassword.length < 4) {
        return res.status(400).json({ error: "Yangi parol kamida 4 ta belgidan iborat bo'lishi kerak" });
    }

    const config = readJSON(CONFIG_FILE, { password: 'electro2026' });

    if (currentPassword !== config.password) {
        return res.status(400).json({ error: "Joriy parol noto'g'ri!" });
    }

    config.password = newPassword;
    writeJSON(CONFIG_FILE, config);

    console.log('🔑 Admin paroli o\'zgartirildi');
    res.json({ success: true, message: "Parol muvaffaqiyatli o'zgartirildi!" });
});

// ─── ADMIN: Check auth status ───
app.get('/api/admin/check', requireAdmin, (req, res) => {
    res.json({ authenticated: true });
});

// ═══════════════════════════════════════════
// SECURITY HEADERS
// ═══════════════════════════════════════════

app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
});

// ═══════════════════════════════════════════
// CATCH-ALL: Serve frontend
// ═══════════════════════════════════════════

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Error handler ───
app.use((err, req, res, next) => {
    console.error('❌ Server xatosi:', err.message);
    res.status(500).json({ error: 'Server xatosi yuz berdi' });
});

// ═══════════════════════════════════════════
// START SERVER
// ═══════════════════════════════════════════

app.listen(PORT, () => {
    console.log('');
    console.log('  ⚡ ═══════════════════════════════════════');
    console.log(`  ⚡  ELECTRO BREND Server`);
    console.log(`  ⚡  Port: ${PORT}`);
    console.log(`  ⚡  http://localhost:${PORT}`);
    console.log('  ⚡ ═══════════════════════════════════════');
    console.log('');
});
