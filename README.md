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