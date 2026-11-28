# Furry Market

Цифровой маркет: Telegram-вход, серверный баланс, скрытая админка, CRUD товаров с фото.

Домен: **furry-market.new.tg**

---

## Почему нет .html файлов?

Это **Next.js** (React). Страницы пишутся как `.tsx`, а HTML генерируется на сервере/при билде.
Так безопаснее: нет открытого исходника админки в статике.

---

## Environment Variables (Vercel)

Project → Settings → Environment Variables → Add для Production + Preview.

| Переменная | Откуда взять | Пример |
|------------|--------------|--------|
| TELEGRAM_BOT_TOKEN | @BotFather → /newbot → токен | 7123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw |
| TELEGRAM_ADMIN_ID | твой числовой ID (@userinfobot) | 7565340953 |
| TELEGRAM_WEBHOOK_SECRET | придумай сам, 32+ символов | Nw7kP2mX9qR4vL8wZ1bE6hF3jA5cD0s |
| SESSION_SECRET | придумай сам, 32+ символов | K9mX2pL7qR4vN8wZ1bE6hF3jA5cD0sT |
| UPSTASH_REDIS_REST_URL | upstash.com → Redis → REST URL | https://eu1-xxx.upstash.io |
| UPSTASH_REDIS_REST_TOKEN | там же → REST TOKEN | AXxxx... |

### Как сгенерировать секрет 32+ символов

```bash
openssl rand -hex 24
```

Или любая длинная случайная строка из букв и цифр.

**Важно:** TELEGRAM_ADMIN_ID и секреты — только в Vercel, нигде в коде.

---

## Upstash (бесплатная БД)

1. https://console.upstash.com → Create Database → Redis
2. Скопируй UPSTASH_REDIS_REST_URL и UPSTASH_REDIS_REST_TOKEN
3. Вставь в Vercel env

---

## Telegram Bot

1. @BotFather → /newbot → получи TOKEN
2. После деплоя один раз открой в браузере:

```
https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://furry-market.new.tg/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>
```

Ответ: {"ok":true,...}

3. Напиши боту /start

---

## Админка

- Путь /admin скрыт: чужим отдаётся 404
- Вход: сайт → Войти → свой User ID → подтвердить в боте → вкладка Админ
- Баланс, баны, товары — только сервер

---

## Деплой

1. Import GitHub repo fgdgsdgedg-web/nightwave-market в Vercel
2. Добавь все env
3. Deploy
4. Домен furry-market.new.tg
5. Webhook бота

Node: 22.x

---

## Защита уже есть

- Админ только по env TELEGRAM_ADMIN_ID
- JWT httpOnly cookie
- /admin → 404 для чужих
- Баланс только серверный
- Rate-limit track
- Логи append-only
- Секреты не в клиенте

## Усилить ещё

- Cloudflare Turnstile на логин
- 2FA через TG на бан/баланс
- HMAC на API
- Алерты в TG

## Идеи для маркета

- Промокоды
- Отзывы
- Категории
- История покупок
- Рефералка
- Уведомление в TG после покупки
