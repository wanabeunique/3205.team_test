# URL Checker

Сервис асинхронной проверки списка URL.

**Стек:** Express + TypeScript (бэкенд), Vue 3 + TypeScript + Pinia (фронтенд).

## Быстрый старт

### Docker (рекомендуется)

```bash
docker compose up --build
```

- Фронтенд: http://localhost:3000
- Бэкенд API: http://localhost:3001
- Healthcheck: http://localhost:3001/api/health

### Без Docker

**Бэкенд:**

```bash
cd backend
npm install
npm run dev        # порт 3001
```

**Фронтенд:**

```bash
cd frontend
npm install
npm run dev        # порт 3000, прокси /api → localhost:3001
```

## API Endpoints

| Метод   | Путь              | Описание                                                  |
| ------- | ----------------- | --------------------------------------------------------- |
| `POST`  | `/api/jobs`       | Создать задание. Тело: `{ "urls": ["https://..."] }`      |
| `GET`   | `/api/jobs`       | Список всех заданий (краткая информация)                  |
| `GET`   | `/api/jobs/:id`   | Детальная информация по заданию (все URL с результатами)  |
| `DELETE`| `/api/jobs/:id`   | Отменить задание                                          |

### Примеры

**Создание задания:**

```bash
curl -X POST http://localhost:3001/api/jobs \
  -H "Content-Type: application/json" \
  -d '{"urls": ["https://google.com", "https://github.com", "https://httpstat.us/404"]}'
```

Ответ: `{ "jobId": "550e8400-e29b-41d4-a716-446655440000" }`

**Список заданий:**

```bash
curl http://localhost:3001/api/jobs
```

**Детали задания:**

```bash
curl http://localhost:3001/api/jobs/550e8400-e29b-41d4-a716-446655440000
```

**Отмена задания:**

```bash
curl -X DELETE http://localhost:3001/api/jobs/550e8400-e29b-41d4-a716-446655440000
```

## Модели данных

### Job

| Поле        | Тип         | Описание                                 |
| ----------- | ----------- | ---------------------------------------- |
| `id`        | `string`    | UUID задания                             |
| `status`    | `JobStatus` | `pending`, `in_progress`, `completed`, `cancelled`, `failed` |
| `urls`      | `UrlResult[]`| Список результатов проверки URL         |
| `createdAt` | `string`    | ISO-8601                                 |
| `updatedAt` | `string`    | ISO-8601                                 |

### UrlResult

| Поле           | Тип         | Описание                                 |
| -------------- | ----------- | ---------------------------------------- |
| `url`          | `string`    | Проверяемый URL                          |
| `status`       | `UrlStatus` | `pending`, `in_progress`, `success`, `error`, `cancelled` |
| `httpStatus`   | `number?`   | HTTP-код ответа (если успешно)           |
| `error`        | `string?`   | Сообщение об ошибке                      |
| `startedAt`    | `string?`   | Время начала обработки (ISO-8601)        |
| `completedAt`  | `string?`   | Время завершения обработки (ISO-8601)    |
| `duration`     | `number?`   | Длительность обработки в мс              |

### JobSummary (список)

| Поле        | Тип         | Описание                                 |
| ----------- | ----------- | ---------------------------------------- |
| `id`        | `string`    | UUID задания                             |
| `status`    | `JobStatus` | Статус задания                           |
| `total`     | `number`    | Количество URL                           |
| `success`   | `number`    | Успешно проверенных                      |
| `error`     | `number`    | С ошибкой                                |
| `createdAt` | `string`    | ISO-8601                                 |

## Логика проверки

- Для каждого URL выполняется HTTP HEAD-запрос (таймаут 10 секунд)
- Перед сохранением результата — случайная задержка 0–10 секунд
- Не более 5 одновременных HEAD-запросов на одно задание
- Допускается одновременная обработка нескольких заданий
- Хранение данных — in-memory

## Структура проекта

```
├── docker-compose.yml
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts              # Express-сервер
│       ├── types.ts              # TypeScript-интерфейсы
│       ├── store.ts              # In-memory хранилище
│       ├── routes/
│       │   └── jobs.ts           # CRUD эндпоинты
│       └── services/
│           └── processor.ts      # Асинхронная обработка URL
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── main.ts
        ├── App.vue
        ├── api/
        │   └── client.ts
        ├── stores/
        │   └── jobs.ts           # Pinia store
        ├── types/
        │   └── index.ts
        └── components/
            ├── StatusBadge.vue
            ├── JobForm.vue
            ├── JobList.vue
            ├── JobDetails.vue
            └── UrlTable.vue
```
