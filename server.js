'use strict';

const path = require('path');
const fs = require('fs');
const express = require('express');
const cookieSession = require('cookie-session');
const crypto = require('crypto');

const PORT = parseInt(process.env.PORT || '3333', 10);
const DATA_PATH = path.join(__dirname, 'data', 'categories.json');
const PASSWORD = process.env.ADMIN_PASSWORD || 'shansony-admin';
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-shansony-secret-change-me';

const app = express();
app.set('trust proxy', 1);

app.use(
  cookieSession({
    name: 'shansony_s',
    keys: [SESSION_SECRET],
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: 'lax',
    httpOnly: true,
  })
);
app.use(express.json({ limit: '32kb' }));

function ensureDataFile() {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(
      DATA_PATH,
      JSON.stringify(
        {
          categories: [],
        },
        null,
        2
      ),
      'utf8'
    );
  }
}

function readDb() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
}

function writeDb(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function isAdmin(req) {
  return !!(req.session && req.session.admin === true);
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

app.get('/api/categories', (req, res) => {
  try {
    const { categories } = readDb();
    const list = (categories || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    res.json({ categories: list });
  } catch (e) {
    res.status(500).json({ error: 'Не удалось прочитать данные' });
  }
});

app.get('/api/auth', (req, res) => {
  res.json({ admin: isAdmin(req) });
});

app.post('/api/login', (req, res) => {
  const p = (req.body && req.body.password) || '';
  if (p && p === PASSWORD) {
    req.session.admin = true;
    return res.json({ ok: true });
  }
  return res.status(401).json({ error: 'Неверный пароль' });
});

app.post('/api/logout', (req, res) => {
  req.session = null;
  res.json({ ok: true });
});

function requireAdmin(req, res, next) {
  if (isAdmin(req)) return next();
  return res.status(401).json({ error: 'Нужен вход' });
}

app.post('/api/categories', requireAdmin, (req, res) => {
  const name = (req.body && String(req.body.name || '').trim()) || '';
  const description = (req.body && String(req.body.description || '').trim()) || '';
  if (!name) {
    return res.status(400).json({ error: 'Укажите название' });
  }
  const db = readDb();
  const list = db.categories || [];
  const id = 'c_' + crypto.randomBytes(6).toString('hex');
  const order = typeof req.body.order === 'number' ? req.body.order : list.length;
  const item = { id, name, description, order };
  list.push(item);
  db.categories = list;
  writeDb(db);
  res.json({ category: item });
});

app.put('/api/categories/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const list = db.categories || [];
  const i = list.findIndex((c) => c.id === id);
  if (i < 0) return res.status(404).json({ error: 'Не найдено' });
  if (req.body.name != null) list[i].name = String(req.body.name).trim();
  if (req.body.description != null) list[i].description = String(req.body.description).trim();
  if (typeof req.body.order === 'number') list[i].order = req.body.order;
  writeDb(db);
  res.json({ category: list[i] });
});

app.delete('/api/categories/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const list = (db.categories || []).filter((c) => c.id !== id);
  if (list.length === (db.categories || []).length) {
    return res.status(404).json({ error: 'Не найдено' });
  }
  db.categories = list;
  writeDb(db);
  res.json({ ok: true });
});

const publicDir = path.join(__dirname, 'public');
app.get('/admin', (req, res) => {
  res.sendFile(path.join(publicDir, 'admin.html'));
});
app.get('/admin/', (req, res) => {
  res.sendFile(path.join(publicDir, 'admin.html'));
});
app.use(express.static(publicDir, { index: 'index.html', extensions: ['html'] }));

ensureDataFile();
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Shansony: http://localhost:${PORT}/  (админ: /admin)`);
  if (PASSWORD === 'shansony-admin') {
    // eslint-disable-next-line no-console
    console.log('Пароль админки по умолчанию: shansony-admin (задайте ADMIN_PASSWORD в .env)');
  }
});
