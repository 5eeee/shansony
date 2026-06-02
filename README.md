# Shansony — B2B-лендинг

> **Полная техническая документация:** [docs/TECHNICAL.md](docs/TECHNICAL.md) · **GitHub:** [github.com/5eeee/shansony](https://github.com/5eeee/shansony) · **Прод:** https://shansony.ru/

B2B-сайт компании Shansony

**Прод:** https://shansony.ru/

## Стек

| Слой | Технологии |
|------|------------|
| Frontend | HTML5, CSS3 (Inter, Outfit), адаптивная вёрстка, SEO, Schema.org |
| Backend | Node.js 18+, Express 4 |
| Хранение | JSON-файл `data/categories.json` |
| Auth | cookie-session, пароль администратора |

## Возможности

- Публичный лендинг с каталогом категорий услуг
- REST API категорий для фронтенда
- Админ-панель `/admin`: CRUD категорий
- SEO-разметка и структурированные данные

## Быстрый старт

```bash
npm install
npm run dev    # nodemon, порт 3333
npm start      # production
```

Откройте http://localhost:3333

## Структура

```
├── public/          # Статика (HTML, CSS, JS, изображения)
├── data/            # categories.json — данные категорий
├── server.js        # Express-сервер и API
└── package.json
```

## API

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/categories` | Список категорий (публичный) |
| POST/PUT/DELETE | `/api/admin/categories` | CRUD (требует авторизации) |

## Переменные окружения

Создайте `.env` по образцу (если используется):

```
ADMIN_PASSWORD=your_password
SESSION_SECRET=random_secret
PORT=3333
```

## Автор

Владимир Кутомкин — [GitHub](https://github.com/5eeee)
