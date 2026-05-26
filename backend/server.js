const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'sushi_cafe_secret_2024';

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// In-memory storage (simulates a database)
const users = [
  {
    id: 1,
    name: 'Адмін',
    email: 'admin@sushi.ua',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    orders: []
  },
  {
    id: 2,
    name: 'Гість',
    email: 'guest@sushi.ua',
    password: bcrypt.hashSync('guest123', 10),
    role: 'user',
    orders: []
  }
];

let orders = [];
let orderIdCounter = 100;

// ─── Auth Middleware ───────────────────────────────────────────
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Необхідна авторизація' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Недійсний токен' });
  }
};

// ─── Auth Routes ───────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'Заповніть всі поля' });
  if (users.find(u => u.email === email))
    return res.status(409).json({ error: 'Email вже зареєстровано' });

  const hashed = bcrypt.hashSync(password, 10);
  const user = { id: Date.now(), name, email, password: hashed, role: 'user', orders: [] };
  users.push(user);

  const token = jwt.sign({ id: user.id, email, name, role: 'user' }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, user: { id: user.id, name, email, role: 'user' } });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Невірний email або пароль' });

  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    JWT_SECRET, { expiresIn: '24h' }
  );
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'Користувача не знайдено' });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

// ─── Menu Routes ───────────────────────────────────────────────
const menuItems = [
  // Роли
  { id: 1, category: 'rolls', name: 'Філадельфія Класик', nameEn: 'Philadelphia Classic', price: 189, weight: 280, description: 'Лосось, вершковий сир, огірок, авокадо', image: '🍣', rating: 4.9, spicy: false, vegan: false, popular: true, ingredients: ['лосось', 'сир Philadelphia', 'огірок', 'авокадо', 'рис', 'норі'] },
  { id: 2, category: 'rolls', name: 'Каліфорнія', nameEn: 'California Roll', price: 159, weight: 250, description: 'Краб, авокадо, огірок, ікра тобіко', image: '🌊', rating: 4.7, spicy: false, vegan: false, popular: true, ingredients: ['краб', 'авокадо', 'огірок', 'ікра тобіко', 'рис'] },
  { id: 3, category: 'rolls', name: 'Дракон', nameEn: 'Dragon Roll', price: 219, weight: 300, description: 'Вугор, авокадо, соус унагі, кунжут', image: '🐉', rating: 4.8, spicy: false, vegan: false, popular: true, ingredients: ['вугор', 'авокадо', 'соус унагі', 'кунжут', 'рис', 'норі'] },
  { id: 4, category: 'rolls', name: 'Спайсі Тунець', nameEn: 'Spicy Tuna', price: 199, weight: 260, description: 'Тунець, спайсі соус, дайкон, огірок', image: '🌶️', rating: 4.6, spicy: true, vegan: false, popular: false, ingredients: ['тунець', 'спайсі соус', 'дайкон', 'огірок', 'рис', 'норі'] },
  { id: 5, category: 'rolls', name: 'Весняний Сад', nameEn: 'Spring Garden', price: 149, weight: 240, description: 'Авокадо, огірок, морква, кунжут, тофу', image: '🌱', rating: 4.5, spicy: false, vegan: true, popular: false, ingredients: ['тофу', 'авокадо', 'огірок', 'морква', 'кунжут', 'рис'] },
  { id: 6, category: 'rolls', name: 'Рожева Пантера', nameEn: 'Pink Panther', price: 229, weight: 290, description: 'Креветка темпура, лосось, сирний соус', image: '🦐', rating: 4.8, spicy: false, vegan: false, popular: true, ingredients: ['креветка темпура', 'лосось', 'сирний соус', 'рис', 'норі'] },
  // Нігірі
  { id: 7, category: 'nigiri', name: 'Нігірі Лосось', nameEn: 'Salmon Nigiri', price: 89, weight: 80, description: 'Свіжий лосось на рисовій подушці', image: '🐟', rating: 4.9, spicy: false, vegan: false, popular: true, ingredients: ['лосось', 'рис', 'васабі'] },
  { id: 8, category: 'nigiri', name: 'Нігірі Тунець', nameEn: 'Tuna Nigiri', price: 99, weight: 80, description: 'Преміум тунець на рисовій подушці', image: '🐠', rating: 4.7, spicy: false, vegan: false, popular: false, ingredients: ['тунець', 'рис', 'васабі'] },
  { id: 9, category: 'nigiri', name: 'Нігірі Вугор', nameEn: 'Eel Nigiri', price: 109, weight: 85, description: 'Запечений вугор з соусом унагі', image: '🐍', rating: 4.8, spicy: false, vegan: false, popular: true, ingredients: ['вугор', 'рис', 'соус унагі'] },
  // Сашімі
  { id: 10, category: 'sashimi', name: 'Сет Лосось 5шт', nameEn: 'Salmon Sashimi Set', price: 179, weight: 150, description: 'П\'ять шматочків свіжого лосося', image: '🍱', rating: 4.9, spicy: false, vegan: false, popular: true, ingredients: ['лосось', 'дайкон', 'імбир', 'васабі'] },
  { id: 11, category: 'sashimi', name: 'Сет Тунець 5шт', nameEn: 'Tuna Sashimi Set', price: 199, weight: 150, description: 'П\'ять шматочків преміум тунця', image: '🔴', rating: 4.8, spicy: false, vegan: false, popular: false, ingredients: ['тунець', 'дайкон', 'імбир', 'васабі'] },
  // Напої
  { id: 12, category: 'drinks', name: 'Зелений чай', nameEn: 'Green Tea', price: 39, weight: 250, description: 'Традиційний японський зелений чай', image: '🍵', rating: 4.6, spicy: false, vegan: true, popular: true, ingredients: ['зелений чай'] },
  { id: 13, category: 'drinks', name: 'Саке', nameEn: 'Sake', price: 79, weight: 100, description: 'Традиційне японське рисове вино', image: '🍶', rating: 4.5, spicy: false, vegan: true, popular: false, ingredients: ['рис', 'вода'] },
  { id: 14, category: 'drinks', name: 'Місо суп', nameEn: 'Miso Soup', price: 59, weight: 250, description: 'Традиційний японський суп з тофу та водоростями', image: '🥣', rating: 4.7, spicy: false, vegan: true, popular: true, ingredients: ['місо паста', 'тофу', 'водорості', 'цибуля'] },
];

app.get('/api/menu', (req, res) => {
  const { category, search } = req.query;
  let items = [...menuItems];
  if (category && category !== 'all') items = items.filter(i => i.category === category);
  if (search) items = items.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.nameEn.toLowerCase().includes(search.toLowerCase())
  );
  res.json(items);
});

app.get('/api/menu/:id', (req, res) => {
  const item = menuItems.find(i => i.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ error: 'Страву не знайдено' });
  res.json(item);
});

// ─── Order Routes ──────────────────────────────────────────────
app.post('/api/orders', authMiddleware, (req, res) => {
  const { items, address, comment } = req.body;
  if (!items || items.length === 0)
    return res.status(400).json({ error: 'Кошик порожній' });

  const enrichedItems = items.map(i => {
    const menuItem = menuItems.find(m => m.id === i.id);
    return { ...i, name: menuItem?.name, price: menuItem?.price };
  });
  const total = enrichedItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const order = {
    id: orderIdCounter++,
    userId: req.user.id,
    userName: req.user.name,
    items: enrichedItems,
    total,
    address: address || 'Самовивіз',
    comment: comment || '',
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  res.status(201).json(order);
});

app.get('/api/orders/my', authMiddleware, (req, res) => {
  const myOrders = orders.filter(o => o.userId === req.user.id);
  res.json(myOrders.reverse());
});

app.get('/api/orders', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ error: 'Доступ заборонено' });
  res.json(orders.reverse());
});

app.patch('/api/orders/:id/status', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ error: 'Доступ заборонено' });
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) return res.status(404).json({ error: 'Замовлення не знайдено' });
  order.status = req.body.status;
  res.json(order);
});

app.listen(PORT, () => console.log(`🍣 Sushi Cafe API running on http://localhost:${PORT}`));
