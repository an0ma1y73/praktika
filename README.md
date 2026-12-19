# Веб-ассистент IT-отдела (Next.js + MCP + Ollama)

**Студент:** Стеблин Иван Владимирович  
**Группа:** ИСП-9.20  
**База практики:** ИП Шарапов Александр Евгеньевич  
**Сроки практики:** 10.11.2026 – 21.12.2026  
**Предметная область:** заявки в IT-отделении организации — создание тикета, назначение исполнителя, смена статуса, закрытие, эскалация; расчёт времени реакции и нагрузки инженеров.

Проект состоит из двух частей: **веб-панели** (работа с заявками без языковой модели) и **чат-ассистента** (модель сама вызывает инструменты собственного MCP-сервера). Обе части используют одну и ту же серверную логику.

---

## 1. Быстрый старт на чистом ПК (Windows, PowerShell)

### 1.1 Что нужно установить

1. **Git** — <https://git-scm.com/downloads>
2. **Python 3.11+** (рекомендуется 3.14) — <https://www.python.org/downloads/>  
   При установке обязательно отметьте **Add Python to PATH**, затем **перезапустите PowerShell**.  
   Если при `python --version` появляется сообщение «Python was not found … Microsoft Store», значит Python не установлен: скачайте его с сайта и повторите проверку. Альтернативно можно использовать лаунчер `py`: `py --version`.
3. **Node.js 20.9+** (рекомендуется 24) — <https://nodejs.org/>
4. **Ollama** — <https://ollama.com/download>

Проверка установки:

```powershell
git --version
python --version
node --version
npm --version
ollama --version
```

### 1.2 Клонирование репозитория

```powershell
git clone https://github.com/an0ma1y73/praktika.git
cd praktika
```

Если каталог `praktika` уже есть и нужно обновить код:

```powershell
cd praktika
git pull
```

### 1.3 Создание токена и файлов окружения

Токен должен быть **одинаковым** в серверной и веб-части. Сгенерируйте его:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(32))"
# если python не найден, используйте лаунчер:
py -c "import secrets; print(secrets.token_urlsafe(32))"
```

Скопируйте примеры конфигурации и вставьте созданный токен в оба файла:

```powershell
Copy-Item mcp_server\.env.example mcp_server\.env
Copy-Item web\.env.example web\.env.local
notepad mcp_server\.env
notepad web\.env.local
```

В `mcp_server/.env` замените `MCP_TOKEN=replace-with-a-long-random-token` на созданный токен.

В `web/.env.local` замените `MCP_TOKEN=replace-with-the-same-token-as-mcp-server` на **тот же** токен.

> Файлы `.env` и `.env.local` не попадают в Git. База `tickets.db` тоже не коммитится: при первом запуске сервер создаст её сам и заполнит примерами.

Если вы работаете в **Git Bash**, а не в PowerShell, используйте `cp` и прямые слеши:

```bash
cp mcp_server/.env.example mcp_server/.env
cp web/.env.example web/.env.local
notepad mcp_server/.env
notepad web/.env.local
```

Активация виртуального окружения в Git Bash:

```bash
source .venv/Scripts/activate
```

### 1.4 Установка зависимостей

```powershell
cd mcp_server
python -m venv .venv
# если python не найден: py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..
cd web
npm install
cd ..
```

Если PowerShell запрещает активацию виртуального окружения, выполните один раз:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

### 1.5 Скачивание модели

```powershell
ollama pull qwen3:4b-instruct
```

Ollama после установки запускается сама и слушает `127.0.0.1:11434`.

### 1.6 Перенос уже скачанной модели без загрузки

Если на другом ПК медленный интернет, модель можно **скопировать** с компьютера, где она уже скачана. Модель останется той же (`qwen3:4b-instruct`), загрузка из интернета не потребуется.

На компьютере-источнике:

1. Закройте Ollama (иконка в трее → **Quit**, либо `taskkill /IM ollama.exe`).
2. Найдите папку `%USERPROFILE%\.ollama\models` (обычно `C:\Users\<вас>\.ollama\models`). Внутри должны быть папки `blobs`, `manifests`, `manifests-v2`, `metadata`. Размер — около 2,5 ГБ.
3. Скопируйте всю папку `models` на флешку или внешний диск.

На новом ПК:

1. Установите Ollama **той же или более новой версии** (актуальную с <https://ollama.com/download>), затем закройте её.
2. Замените папку `%USERPROFILE%\.ollama\models` скопированной (с сохранением структуры `blobs`, `manifests`, `manifests-v2`, `metadata`).
3. Запустите Ollama и проверьте:

```powershell
ollama list
```

В списке должна появиться строка `qwen3:4b-instruct` без скачивания. Для страховки можно выполнить `ollama pull qwen3:4b-instruct` — при корректно скопированных файлах он сразу сообщит, что модель уже есть, либо докачает только недостающие части.

Другой вариант — держать папку моделей на внешнем диске и задать переменную `OLLAMA_MODELS` на путь к ней, затем перезапустить Ollama. Но проще и надёжнее скопировать папку в профиль пользователя.

### 1.7 Запуск

Нужны **три отдельные консоли PowerShell**.

**Консоль 1 — MCP-сервер:**

```powershell
cd praktika\mcp_server
.venv\Scripts\Activate.ps1
python server.py
```

Сервер поднимается по адресу `http://127.0.0.1:8000/mcp`.

**Консоль 2 — веб-панель:**

```powershell
cd praktika\web
npm run dev
```

Откройте <http://localhost:3000>.

**Консоль 3 — приёмочные проверки:**

```powershell
cd praktika\mcp_server
.venv\Scripts\Activate.ps1
python check.py
```

Ожидаемый результат: `успешно 26, ошибок 0`.

### 1.8 Дополнительная проверка

Дополнительно в папке `web` можно выполнить:

```powershell
npm run lint
npm run build
```

На главной странице должны быть зелёные индикаторы «MCP-сервер — работает» и «Языковая модель — работает».

---

## 2. macOS / Linux

Отличия только в активации виртуального окружения:

```bash
git clone https://github.com/an0ma1y73/praktika.git
cd praktika
python3 -m venv mcp_server/.venv
source mcp_server/.venv/bin/activate
pip install -r mcp_server/requirements.txt
cp mcp_server/.env.example mcp_server/.env
cp web/.env.example web/.env.local
# отредактируйте оба файла и вставьте одинаковый токен
cd web && npm install && cd ..
ollama pull qwen3:4b-instruct
```

Запуск:

```bash
# терминал 1
source mcp_server/.venv/bin/activate && python mcp_server/server.py
# терминал 2
cd web && npm run dev
# терминал 3
source mcp_server/.venv/bin/activate && python mcp_server/check.py
```

---

## 3. Структура проекта

```text
praktika/
├── README.md
├── JOURNAL.md
├── mcp_server/
│   ├── server.py          # инструменты, ресурсы, промпт, авторизация
│   ├── db.py              # SQLite: схема, сиды, параметризованные запросы
│   ├── check.py           # приёмочный клиент (26 проверок)
│   ├── requirements.txt
│   ├── .env.example
│   └── tickets.db         # создаётся при первом запуске, не коммитится
└── web/
    ├── app/               # страницы, Server Actions, /api/chat, /api/prompts
    ├── lib/               # MCP-клиент, модель, подтверждения, справочник
    ├── types/             # общие типы TypeScript
    ├── package.json
    └── .env.example
```

---

## 4. Реализованные примитивы MCP

### Инструменты

| Инструмент | Назначение |
|---|---|
| `search_tickets` | поиск по заголовку и описанию, фильтры по статусу и приоритету |
| `get_ticket` | полная карточка заявки с SLA, инженером и временем реакции |
| `create_ticket` | создание заявки в статусе «новая» |
| `assign_engineer` | назначение инженера и фиксация времени реакции |
| `change_status` | смена статуса, кроме закрытия |
| `escalate_ticket` | перевод в статус «эскалирована» |
| `close_ticket` | необратимое закрытие — только с подтверждения человека |
| `get_currency_rate` | курс валюты внешнего сервиса и пересчёт в рубли |
| `get_engineer_load` | открытые заявки и среднее время реакции по инженерам |

### Ресурсы

- `tickets://list` — список всех заявок в JSON;
- `tickets://categories` — категории с SLA, инженеры, статусы, приоритеты, ограничения;
- `tickets://tickets/{ticket_id}` — карточка одной заявки по шаблону.

### Промпт

- `triage_ticket` — разбор заявки с подстановкой SLA и нагрузки инженеров.

---

## 5. Переменные окружения

| Файл | Переменная | Назначение |
|---|---|---|
| `mcp_server/.env` | `MCP_TOKEN` | токен доступа к MCP-серверу |
| | `MCP_HOST`, `MCP_PORT` | адрес и порт (по умолчанию `127.0.0.1:8000`) |
| | `ACADEMY_API_URL` | базовый адрес сервиса учебных API |
| | `ACADEMY_API_FAULT` | управляемый отказ для проверки ошибок (обычно закомментирован) |
| | `TICKETS_DB` | необязательный путь к файлу SQLite |
| `web/.env.local` | `MCP_URL` | адрес MCP-сервера, `http://127.0.0.1:8000/mcp` |
| | `MCP_TOKEN` | тот же токен, что на сервере |
| | `LLM_PROVIDER`, `LLM_MODEL` | `ollama` и `qwen3:4b-instruct` |
| | `OLLAMA_BASE_URL` | `http://127.0.0.1:11434` |
| | `TOOL_APPROVAL_SECRET` | необязательный секрет подписи подтверждений |

---

## 6. Частые проблемы

| Симптом | Причина и решение |
|---|---|
| `401 Unauthorized` в `check.py` или на сайте | Токены в `mcp_server/.env` и `web/.env.local` не совпадают. Сравните их: `grep MCP_TOKEN mcp_server/.env web/.env.local` (в Git Bash) или `findstr MCP_TOKEN mcp_server\.env web\.env.local` (в PowerShell). Значения должны быть одинаковыми без кавычек и лишних пробелов. После исправления перезапустите сервер и сайт. Если токен задан ещё и в переменной окружения PowerShell (`$env:MCP_TOKEN`), удалите её: `Remove-Item Env:MCP_TOKEN`. |
| В логах `GET / 404`, `GET /favicon.ico 404`, `POST/GET /mcp 401` | Это ожидаемо, если вы открыли `http://127.0.0.1:8000/mcp` в браузере: у MCP нет главной страницы, а браузер не передаёт bearer-токен. Рабочий интерфейс — `http://localhost:3000`. Такие запросы можно игнорировать. |
| Сайт пишет «MCP-сервер не запущен», хотя `python server.py` работает | 1) После изменения `web/.env.local` обязательно **перезапустите** `npm run dev` — Next.js читает env только при старте. 2) Убедитесь, что файл лежит именно в `web\.env.local`, а не в корне проекта. 3) Сравните токены: `findstr MCP_TOKEN mcp_server\.env web\.env.local`. 4) Проверьте порт: `Test-NetConnection 127.0.0.1 -Port 8000`. 5) Запустите `python check.py` из папки `mcp_server`: если он проходит 26 проверок, сервер исправен и проблема в конфигурации веб-части. |
| На главной «MCP-сервер — недоступен» | Не запущен `server.py` или занят порт 8000. Проверьте первую консоль. |
| «Языковая модель — недоступна» | Не запущена Ollama или не скачана модель. Выполните `ollama pull qwen3:4b-instruct`. |
| Пустой список заявок | База удалена. Перезапустите сервер — `init_db` создаст схему и примеры заново. |
| `Python was not found … Microsoft Store` | Python не установлен либо включён псевдоним Store. Установите Python с <https://www.python.org/downloads/> с галочкой **Add Python to PATH**, перезапустите терминал. Если он уже установлен — отключите псевдонимы `python.exe`/`python3.exe` в `Параметры → Приложения → Дополнительные параметры → Псевдонимы приложений` и используйте `py`. |
| `Copy-Item: command not found` | Вы в Git Bash, а инструкция написана для PowerShell. Используйте `cp mcp_server/.env.example mcp_server/.env` и `cp web/.env.example web/.env.local`. |
| `python` не активирует `.venv` в PowerShell | Выполните `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`. |
| Ошибки сборки после клонирования | Повторите `npm install` в папке `web`. |
| Чат не отвечает | Проверьте, что запущены все три процесса и модель загружена в Ollama. |

---

## 7. Безопасность

- Не коммитьте `.env`, `.env.local`, `tickets.db`, `.venv`, `node_modules`, `.next`.
- Токен и адрес MCP живут только на сервере Next.js и не передаются в браузер.
- Закрытие заявки — необратимая операция и всегда требует подтверждения человеком.
- Тексты из базы и внешнего сервиса считаются данными, а не инструкциями для модели.

Если токен когда-либо попадал в репозиторий, сгенерируйте новый и замените его в обоих файлах окружения.

---

## 8. Технологии

Python 3.14, `mcp[cli]==2.1.1`, `httpx2==2.16.0`, `python-dotenv==1.2.4`, SQLite, Node.js 24, Next.js 16.3.0, React 19.2.8, Tailwind CSS 4, AI SDK 7.0.133, `@ai-sdk/mcp` 2.0.71, `ai-sdk-ollama` 4.4.0, TypeScript, модель `qwen3:4b-instruct` через Ollama.
