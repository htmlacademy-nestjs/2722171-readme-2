# Readme API

Микросервисный backend многопользовательского блога на NestJS, собранный в
integrated Nx-монорепозитории.

В состав проекта входят:

- `api-gateway` — публичная точка входа, JWT-авторизация и агрегация;
- `users` — пользователи, профили, пароли и подписки в MongoDB;
- `blog` — публикации, комментарии, лайки и репосты в PostgreSQL;
- `file-vault` — загрузка JPEG/PNG и метаданные файлов;
- `notify` — RabbitMQ-события и email-дайджесты через SMTP;
- `shared-types` — общие контракты сервисов.

Полная инструкция по настройке окружения, запуску инфраструктуры, миграциям,
старту приложений и проверке находится в [specification.md](./specification.md).
Примеры публичных HTTP-запросов находятся в
[requests/api-gateway.http](./requests/api-gateway.http).

## Контейнерный запуск

Полный локальный стенд (пять приложений, базы данных, RabbitMQ и Mailpit):

```bash
docker compose -f docker-compose.dev.yml up --build
```

API Gateway будет доступен на `http://localhost:3000`, Swagger — на
`http://localhost:3000/api/spec`, Mailpit — на `http://localhost:8025`.
Миграции PostgreSQL применяются одноразовым сервисом `blog-migrate` до запуска
блога.

Для stage-окружения используется `docker-compose.stage.yml`: конфигурация не
публикует базы данных и внутренние сервисы, а пароли, JWT-ключи и SMTP-параметры
получает из переменных окружения. Сначала скопируйте `.env.stage.example` в
`.env.stage`, замените все демонстрационные значения, затем проверьте и запустите
конфигурацию:

```bash
docker compose --env-file .env.stage -f docker-compose.stage.yml config
docker compose --env-file .env.stage -f docker-compose.stage.yml up -d --build
```

Файл `.env.stage` не должен попадать в Git.
