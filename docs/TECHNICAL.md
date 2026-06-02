# Техническая документация — Shansony B2B Landing

> Репозиторий: [github.com/5eeee/shansony](https://github.com/5eeee/shansony)  
> Прод: https://shansony.ru/  
> Автор: Владимир Кутомкин

## 1. Назначение

B2B-лендинг компании Shansony: поставки из Китая и брендирование под ключ. Публичная витрина категорий услуг + лёгкая админка без БД.

## 2. Стек

HTML5 · CSS3 (Inter, Outfit) · Express 4 · cookie-session · JSON-хранилище · Schema.org SEO

## 3. Структура

```
├── public/                 # HTML, CSS, JS, изображения
├── data/categories.json    # Данные категорий
├── server.js               # Express API + static
└── package.json
```

## 4. API

| Метод | Путь | Auth |
|-------|------|------|
| GET | `/api/health` | — |
| GET | `/api/categories` | — |
| POST | `/api/login`, `/api/logout` | — |
| GET | `/api/auth` | — |
| POST | `/api/categories` | admin session |
| PUT | `/api/categories/:id` | admin |
| DELETE | `/api/categories/:id` | admin |
| GET | `/admin` | HTML админки |

## 5. Переменные окружения

| Переменная | По умолчанию | Описание |
|------------|--------------|----------|
| `PORT` | 3333 | Порт сервера |
| `ADMIN_PASSWORD` | — | Пароль админки |
| `SESSION_SECRET` | — | Секрет cookie-session |

## 6. Запуск

```bash
npm install
# .env: ADMIN_PASSWORD, SESSION_SECRET
npm run dev     # nodemon
npm start       # production
```

http://localhost:3333 · Админка: http://localhost:3333/admin

## 7. SEO

- Meta-теги, Open Graph
- Schema.org разметка
- Семантическая HTML-структура

## 8. Деплой

Node.js на VPS + reverse proxy (Nginx) на порт 3333. Файл `data/categories.json` сохраняется на диске — включите в бэкап.
