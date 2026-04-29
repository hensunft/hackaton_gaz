# NN Database #2026: демо-система анализа ИИ-инициатив банка

Тестовый dockerized web-проект для каталога, фильтрации, сравнения и LLM-анализа ИИ-инициатив коммерческого банка. Все данные искусственные и предназначены только для демонстрации.

## Быстрый запуск

```bash
cp .env.example .env
docker compose up --build
```

После запуска:

- frontend: http://localhost:5173
- backend OpenAPI: http://localhost:8000/docs
- healthcheck: http://localhost:8000/api/health

С другого устройства в той же сети открывайте по IP машины, где запущен Docker:

```text
http://<IP-адрес-сервера>:5173
```

Frontend автоматически будет обращаться к backend по тому же хосту на порту `8000`, например `http://<IP-адрес-сервера>:8000`.

Если нужно пересоздать seed-данные с нуля:

```bash
docker compose down -v
docker compose up --build
```

## Если Docker не запускается

Ошибка вида:

```text
failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine
```

означает, что Docker CLI установлен, но Docker Engine/Docker Desktop сейчас не запущен или выбран недоступный Docker context. В проекте Dockerfile уже есть: `backend/Dockerfile` и `frontend/Dockerfile`; отдельный корневой Dockerfile для этого compose-проекта не нужен.

Проверьте на Windows:

```powershell
docker version
docker context ls
```

Запустите Docker Desktop и дождитесь статуса `Docker is running`, затем повторите:

```powershell
docker compose up --build
```

Если Docker Desktop запущен, но context смотрит не туда:

```powershell
docker context use desktop-linux
docker compose up --build
```

Ollama поднимается отдельно. По умолчанию backend ждёт её по адресу:

```env
OLLAMA_BASE_URL=http://host.docker.internal:11434
OLLAMA_MODEL=llama3
OLLAMA_TIMEOUT_SECONDS=90
```

## Структура

```text
backend/       FastAPI, SQLAlchemy, сервисы анализа, Ollama и mock search
frontend/      React + Vite + TypeScript, UI для viewer/admin режимов
database/      SQL-инициализация PostgreSQL со схемой и seed-данными
docker-compose.yml
.env.example
```

## База данных

Основные таблицы:

- `ai_initiatives` - каталог ИИ-инициатив.
- `departments` - справочник департаментов.
- `business_processes` - справочник бизнес-процессов.
- `metric_definitions` - метрики `NPV`, `PI`, `DPP`, `ARR`.
- `initiative_metrics` - значения метрик по инициативам.
- `risk_assessments` - риски внедрения.
- `analysis_requests` - история запросов к ИИ-ассистенту.

Тестовые банковские заглушки:

- `test_call_records`
- `test_chatbot_dialogs`
- `test_transactions`
- `test_fraud_patterns`
- `test_credit_applications`
- `test_documents`

## Seed-данные

В базе создаются 10 вымышленных инициатив:

- производственная и новая антифрод-модели;
- open-source fraud baseline;
- чат-бот поддержки;
- голосовой ассистент колл-центра;
- классификатор обращений;
- прогнозирование нагрузки колл-центра;
- кредитный скоринг;
- извлечение данных из документов;
- анализ тональности.

Для каждой инициативы заполнены демонстрационные `NPV`, `PI`, `DPP`, `ARR`, риски, стоимость, latency и статус.

## API

- `GET /api/initiatives` - каталог с фильтрами и сортировкой.
- `GET /api/initiatives/{id}` - карточка инициативы.
- `POST /api/initiatives` - добавление инициативы из developer mode.
- `GET /api/departments`
- `GET /api/business-processes`
- `GET /api/metrics`
- `POST /api/analysis` - запуск анализа через Ollama.
- `GET /api/analysis` - история анализов.
- `GET /api/analysis/{id}` - сохранённый отчёт.
- `GET /api/health` - backend, PostgreSQL, Ollama.

## Как работает демонстрационный анализ

Backend сохраняет запрос в `analysis_requests`, определяет бизнес-процесс по ключевым словам, выбирает релевантные инициативы, агрегирует тестовые таблицы, добавляет mock-результаты внешнего поиска и формирует промпт для Ollama.

Важно: реальные ML-модели не запускаются. LLM получает только описания, метрики и агрегированные тестовые данные и формирует аналитический отчёт. Параллельный запуск анализа запрещён через backend lock: если один анализ уже идёт, второй получит понятное сообщение.

## Demo-запросы

- `Я разработал новую модель для улучшения защиты от мошенников, нужно сравнить ее с той, которая используется сейчас.`
- `Клиенты очень быстро бросают трубку, не дожидаясь ответа оператора, нужно решить эту проблему.`
- `Нужно снизить нагрузку на операторов контактного центра с помощью ИИ.`
- `Нужно оценить, можно ли заменить текущую антифрод-модель более дешёвым решением.`
- `Нужно найти ИИ-решения для автоматической обработки клиентских обращений.`

## Интерфейс

Реализованы два режима:

- viewer: каталог, поиск, сортировка по `NPV`, `PI`, `DPP`, `ARR`, фильтры, карточка инициативы, страница ассистента, история;
- admin/developer mode: вход через `Enter developer mode`, кнопка добавления проекта и форма создания новой ИИ-инициативы с auto-расчётом демо-метрик.

Внешний стиль повторяет присланные экранные формы: большая светлая рабочая область, серые плашки метрик, нижняя навигация `About / Home / Profile / Contact`, `NN Database #2026`.

## Ограничения прототипа

- Финансовая оценка демонстрационная и не является точным расчётом банка.
- Данные полностью искусственные.
- Интернет-поиск реализован отдельным mock-сервисом `search_service.py`.
- Ollama считается внешним медленным LLM-сервером и обрабатывает один анализ за раз.
- Авторизация и настоящие роли пользователей не реализованы; режим admin включается переключателем в интерфейсе.
