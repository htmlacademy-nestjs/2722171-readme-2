# Readme: запуск проекта

## Требования

- Node.js 26.13.0 LTS (версия закреплена в `.nvmrc`);
- npm 11.20.0 или совместимая версия;
- Docker с поддержкой Docker Compose v2.

## Установка

```bash
npm ci
```

Создайте локальные файлы конфигурации из примеров:

```bash
cp apps/users/.env.example apps/users/.env
cp apps/blog/prisma/.env.example apps/blog/prisma/.env
cp apps/file-vault/.env.example apps/file-vault/.env
cp apps/notify/.env.example apps/notify/.env
cp apps/api-gateway/.env.example apps/api-gateway/.env
```

В PowerShell вместо `cp` можно использовать `Copy-Item`. Значения `change-me`
и шаблонные JWT-секреты предназначены только для локальной разработки.

## Инфраструктура

Запустите MongoDB пользователей, PostgreSQL блога, MongoDB уведомлений,
RabbitMQ и Mailpit:

```bash
docker compose --env-file apps/users/.env -f apps/users/docker-compose.dev.yml up -d
docker compose --env-file apps/blog/prisma/.env -f apps/blog/docker-compose.dev.yml up -d
docker compose --env-file apps/notify/.env -f apps/notify/docker-compose.dev.yml up -d
```

Подготовьте Prisma Client и схему PostgreSQL:

```bash
npm run db:generate:blog
npm run db:migrate:blog
npm run db:seed:blog
```

Служебные интерфейсы локальной инфраструктуры:

| Сервис              | Адрес                  |
| ------------------- | ---------------------- |
| Mongo Express       | http://localhost:8081  |
| PgAdmin             | http://localhost:5050  |
| RabbitMQ Management | http://localhost:15672 |
| Mailpit             | http://localhost:8025  |

## Приложения

Запустите каждую команду в отдельном терминале:

```bash
npm run start:users
npm run start:blog
npm run start:file-vault
npm run start:notify
npm run start:api-gateway
```

| Приложение    | Назначение                                      | Порт |
| ------------- | ----------------------------------------------- | ---: |
| `api-gateway` | Единая точка входа, аутентификация и агрегация  | 3000 |
| `users`       | Пользователи, пароли, профили и подписки        | 3001 |
| `blog`        | Публикации, комментарии, лайки, репосты и поиск | 3002 |
| `file-vault`  | Метаданные и хранение загруженных файлов        | 3003 |
| `notify`      | Email-рассылки и обработка событий RabbitMQ     | 3004 |

Публичный REST API доступен через `http://localhost:3000/api`. Swagger UI
Gateway находится на `http://localhost:3000/api/spec`; документация каждого
предметного сервиса доступна по тому же пути на его порту. Готовые запросы для
REST Client находятся в `requests/api-gateway.http`.

## Проверка

```bash
npm run format
npm run check
```

`npm run check` запускает линтер, модульные тесты и production-сборку всех пяти
приложений и общей библиотеки.

## Архитектура

Редактируемая схема находится в `specification.drawio`, экспортированные версии
— в `specification.svg` и `specification.png`. API Gateway выполняет синхронные
HTTP-запросы к предметным сервисам и агрегирует ответы. События
`user.registered` и `post.published` передаются асинхронно через RabbitMQ.
Сервисы владеют собственными хранилищами и не обращаются к базам данных друг
друга напрямую.
