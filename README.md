# Сервіс інвентаризації

Лабораторна робота №7: облік речей на Express.js, PostgreSQL і Docker.

## Що потрібно
- Docker Desktop (запущений)
- Git

## Запуск
1. Склонуйте репозиторій і перейдіть у його теку:
   ```bash
   git clone https://github.com/mo1cy/web-lab-7.git
   cd web-lab-7
   ```
2. Створіть файл `.env` за зразком і задайте свій пароль:
   ```bash
   cp .env.sample .env
   ```
3. Запустіть:
   ```bash
   docker compose up --build
   ```
4. Сервер буде доступний на http://localhost:8080 (порт задає `HOST_PORT`).

## Налаштування (.env)
| Змінна | Призначення |
|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | користувач, пароль і назва бази |
| `DB_HOST`, `DB_PORT` | адреса бази для сервера |
| `SERVER_HOST`, `SERVER_PORT` | аргументи `--host` і `--port` сервера |
| `PHOTOS_DIR` | аргумент `--cache`: тека для файлів фото |
| `HOST_PORT` | порт на комп'ютері |

## Зупинка
- `docker compose down` зупиняє сервіс, дані та фото зберігаються.
- `docker compose down --volumes` зупиняє сервіс і **видаляє** дані та фото.

## API

Форми реєстрації та пошуку видані разом із завданням і не змінювались, тому сервер реалізує їхні шляхи `/register` і `/search`.

### Операції
| Метод і шлях | Тіло або параметри | Успіх | Помилки |
|---|---|---|---|
| `GET /forms/register` | немає | 200 `text/html` | 500 |
| `GET /forms/search` | немає | 200 `text/html` | 500 |
| `POST /register` | `multipart/form-data`: `inventory_name` (обов.), `description`, `photo` | 201 JSON, `Location: /inventory/{id}` | 400, 413, 415, 500 |
| `GET /inventory` | немає | 200 JSON, масив речей | 500 |
| `GET /inventory/{id}` | немає | 200 JSON | 404, 500 |
| `PATCH /inventory/{id}` | `application/json`: `name`, `description` (хоча б одне) | 200 JSON | 400, 404, 415, 500 |
| `DELETE /inventory/{id}` | немає | 204 без тіла | 404, 500 |
| `GET /inventory/{id}/photo` | немає | 200 `image/*` | 404, 500 |
| `PUT /inventory/{id}/photo` | `multipart/form-data`: `photo` (обов.) | 200 JSON | 400, 404, 413, 415, 500 |
| `GET /search` | параметри запиту: `id` (обов.), `includePhoto` | 200 JSON | 400, 404, 500 |
| `GET /docs` | немає | 200 `text/html` (Swagger UI) | 500 |
| `GET /openapi.json` | немає | 200 JSON, специфікація OpenAPI | 500 |

Параметр шляху `id`: ціле додатне число. Якщо такої речі немає або `id` не є таким числом, відповідь 404.

### Річ у відповіді
| Поле | Тип | Хто задає |
|---|---|---|
| `id` | ціле число | сервер |
| `name` | рядок, 1–200 символів, не лише пробіли | клієнт |
| `description` | рядок (може бути порожнім) | клієнт |
| `photoUrl` | рядок або `null` | сервер |

У відповіді `GET /search` поле `photoUrl` є лише тоді, коли передано `includePhoto=on`.

### Фото
JPEG, PNG, GIF або WEBP до 5 МБ. Тип перевіряється за вмістом файлу. Річ можна зареєструвати без фото.

### Документація
Інтерактивна документація Swagger UI: http://localhost:8080/docs. Специфікація API у файлі `openapi.yaml`, вона ж віддається за адресою `/openapi.json`.

### Помилки
Усі помилки, крім відповідей без тіла, мають вигляд `{"error": "КОД", "message": "пояснення"}`. Відповіді JSON мають тип `application/json`.

| Статус | `error` | Коли |
|---|---|---|
| 400 | `NAME_REQUIRED` | назви немає або вона порожня |
| 400 | `INVALID_DATA` | некоректне тіло, поле або параметр `id` у пошуку |
| 400 | `INVALID_PHOTO` | файл не є дозволеним зображенням |
| 400 | `PHOTO_REQUIRED` | у `PUT` не передано фото |
| 404 | `NOT_FOUND` | речі або шляху не існує |
| 404 | `PHOTO_NOT_FOUND` | річ є, але фото не завантажене |
| 405 | `METHOD_NOT_ALLOWED` | метод не підтримується |
| 413 | `PHOTO_TOO_LARGE` | фото більше 5 МБ |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | неправильний `Content-Type` запиту |
| 500 | `INTERNAL_ERROR` | внутрішня помилка сервера |

### Непідтримувані методи (405)
| Шлях | Заголовок `Allow` |
|---|---|
| `/forms/register`, `/forms/search` | `GET, HEAD` |
| `/register` | `POST` |
| `/inventory` | `GET, HEAD` |
| `/inventory/{id}` | `GET, HEAD, PATCH, DELETE` |
| `/inventory/{id}/photo` | `GET, HEAD, PUT` |
| `/search` | `GET, HEAD` |
| `/docs`, `/openapi.json` | `GET, HEAD` |