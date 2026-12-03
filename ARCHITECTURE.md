# RoadMap — Архитектура и модель данных

## Обзор

RoadMap — лёгкий локальный навигатор для инженеров аутсорсинговой технической поддержки.  
Хранит структурированные сведения о клиентах, их инфраструктуре, способах подключения и связанных сервисах.  
Не содержит паролей и секретов — только ссылки на Bitpass и Confluence.

---

## Модель данных

### Иерархия связей

```
Holding (холдинг)
  └── Asset (актив / юрлицо)
        └── Client (клиент / точка обслуживания)
              ├── Domain[] (домены — основные, внутренние, сервисные)
              ├── Service[] (сервисы — виртуализация, бэкап, почта и т.д.)
              ├── Connection[] (профили подключения — VPN, RDP, SSH)
              └── Certificate[] (сертификаты — привязаны к доменам и сервисам)
```

### Сущности

#### Holding (Холдинг)
Группа связанных активов. Один холдинг может объединять несколько юридических лиц.

| Поле | Тип | Описание |
|------|-----|----------|
| id | string | Уникальный идентификатор |
| name | string | Полное наименование |
| short_name | string | Краткое имя для UI |
| description | string | Описание деятельности |
| color | string | HEX-цвет для визуальной идентификации |

#### Asset (Актив)
Юридическое лицо или физическая площадка. Принадлежит одному холдингу.

| Поле | Тип | Описание |
|------|-----|----------|
| id | string | Уникальный идентификатор |
| name | string | Наименование юрлица |
| holding_id | string | Ссылка на холдинг |
| inn | string | ИНН |
| location | string | Адрес / расположение |

#### Client (Клиент)
Точка обслуживания — конкретный объект аутсорсинга.

| Поле | Тип | Описание |
|------|-----|----------|
| id | string | Уникальный идентификатор |
| name | string | Отображаемое имя |
| asset_id | string | Ссылка на актив |
| holding_id | string | Ссылка на холдинг (для быстрого фильтра) |
| priority | enum | high / medium / low |
| sla | string | Режим SLA (24/7, 8/5) |
| contract | string | Номер договора |
| description | string | Краткое описание инфраструктуры |
| domain_ids | string[] | Связанные домены |
| service_ids | string[] | Используемые сервисы |
| connection_ids | string[] | Профили подключения |
| tags | string[] | Теги для поиска и фильтрации |

#### Domain (Домен)
DNS-домен — публичный, внутренний (AD) или сервисный.

| Поле | Тип | Описание |
|------|-----|----------|
| id | string | Уникальный идентификатор |
| name | string | Имя домена |
| type | enum | primary / internal / service |
| registrar | string? | Регистратор (для публичных) |
| client_ids | string[] | Клиенты, использующие домен |
| dns_hosted | bool | Находится ли DNS на обслуживании |
| notes | string | Примечания |

#### Service (Сервис)
ИТ-сервис — виртуализация, бэкап, почта, шлюз, балансировщик.

| Поле | Тип | Описание |
|------|-----|----------|
| id | string | Уникальный идентификатор |
| name | string | Название (VMware vSphere, Veeam B&R и т.д.) |
| type | enum | virtualization / backup / email / email_gateway / gateway / load_balancer |
| version | string | Версия |
| description | string | Краткое описание |
| client_ids | string[] | Обслуживаемые клиенты |
| domain_ids | string[] | Связанные домены |
| shared | bool | Является ли общим для нескольких клиентов |
| shared_with | string[]? | Дополнительные клиенты (если shared) |
| confluence_url | string | Ссылка на страницу в Confluence |
| bitpass_folder | string | Путь к папке в Bitpass |
| status | enum | operational / warning / critical |

#### Connection (Подключение)
Профиль удалённого доступа.

| Поле | Тип | Описание |
|------|-----|----------|
| id | string | Уникальный идентификатор |
| name | string | Название подключения |
| type | enum | vpn / rdp / ssh / web |
| protocol | string | Протокол (SSTP, WireGuard, IPSec, OpenVPN, RDP, SSH) |
| gateway | string | Адрес шлюза |
| port | number | Порт |
| client_id | string | Клиент |
| bitpass_entry | string | Путь к записи в Bitpass |
| notes | string | Примечания (например, «через VPN») |

#### Certificate (Сертификат)
SSL/TLS-сертификат, связанный с доменом и сервисами.

| Поле | Тип | Описание |
|------|-----|----------|
| id | string | Уникальный идентификатор |
| name | string | CN / имя сертификата |
| type | enum | wildcard / single / san |
| issuer | string | Удостоверяющий центр |
| domain_id | string | Связанный домен |
| service_ids | string[] | Сервисы, использующие сертификат |
| expires_at | datetime | Дата истечения |
| prtg_sensor_id | string | ID сенсора в PRTG |
| auto_renew | bool | Автопродление |
| status | enum | valid / expiring / expired (рассчитывается автоматически) |

---

## Структура интерфейса

### Layout

```
┌──────────────────────────────────────────────────────────┐
│ Sidebar (272px)  │  Client Detail (flex-1)              │
│ ┌──────────────┐ │ ┌──────────────────────────────────┐ │
│ │ Logo + Search│ │ │ Header: имя, холдинг, SLA, ссылки│ │
│ │ Holding tabs │ │ ├──────────────────────────────────┤ │
│ ├──────────────┤ │ │ Tabs: Обзор|Сервисы|Домены|...   │ │
│ │ Client list  │ │ ├──────────────────────────────────┤ │
│ │ • priority   │ │ │                                  │ │
│ │ • holding    │ │ │  Tab Content                     │ │
│ │ • sla        │ │ │  (Overview / Services / ...)     │ │
│ │              │ │ │                                  │ │
│ └──────────────┘ │ └──────────────────────────────────┘ │
├──────────────────────────────────────────────────────────┤
│ Status bar: git branch | sync time | stats              │
└──────────────────────────────────────────────────────────┘
```

### Вкладки клиента

1. **Обзор** — сводная информация: статистика, описание, компактные карточки сервисов и подключений, алерты по сертификатам
2. **Сервисы** — полные карточки, сгруппированные по типу (виртуализация, бэкап, почта, шлюзы, балансировщики)
3. **Домены** — список доменов с типами, связанными сервисами и сертификатами
4. **Подключения** — профили VPN/RDP/SSH с адресами и ссылками на Bitpass
5. **Сертификаты** — статус из PRTG, привязка к сервисам, автопродление

---

## Архитектура интеграций

### Локальный стек

```
Python (Flask/FastAPI) ←→ JSON files (Git) ←→ Git remote
       ↕
  React SPA (статика)
```

- **Данные**: JSON-файлы в репозитории Git
- **Бэкенд**: Python-скрипт для чтения JSON и отдачи API (опционально — просто статика)
- **Фронтенд**: React SPA, собирается в статику
- **Синхронизация**: `git pull` / `git push` для совместного редактирования

### Интеграция с PRTG (статусы сертификатов)

```
PRTG API → Python script → обновление status в certificates → JSON → git commit
```

- Cron-задача каждые 6 часов опрашивает PRTG API
- Для каждого сертификата с `prtg_sensor_id` проверяется статус сенсора
- Статус обновляется: `valid` / `expiring` (< 30 дней) / `expired`
- Изменения коммитятся в Git автоматически

### Интеграция с Confluence

Прямые ссылки из сервисов на страницы документации. Формат:
```
https://confluence.company.ru/pages/{service-slug}
https://confluence.company.ru/client/{client-id}
```

### Интеграция с Bitpass

Прямые ссылки на записи/папки. Формат:
```
https://bitpass.company.ru/folder/{path}
https://bitpass.company.ru/entry/{path}
```

### Совместное редактирование

```
Инженер A → git commit → git push → origin
Инженер B → git pull → видит изменения
```

Рекомендации:
- Использовать Git-ветки для черновиков изменений
- Валидация JSON при commit (pre-commit hook)
- Merge-conflict resolution: последний коммит побеждает (для разных клиентов конфликтов не будет)

---

## Принципы проектирования

1. **Никаких секретов** — пароли, ключи и токены только в Bitpass
2. **Ссылки, не данные** — RoadMap указывает, где найти подробности
3. **Общие сервисы** — один сервис может обслуживать несколько клиентов (shared: true)
4. **Многие-ко-многим** — домены и сервисы связаны через массивы ID
5. **Компактность** — интерфейс остаётся быстрым при 100+ клиентах
6. **Оффлайн-first** — работает без сети, синхронизация по требованию

---

## Развёртывание

```bash
# 1. Клонировать репозиторий
git clone git@company.ru:it/roadmap.git
cd roadmap

# 2. Установить зависимости
npm install

# 3. Запустить dev-сервер
npm run dev

# 4. Или собрать для production
npm run build
# → dist/ (статика, можно открыть через nginx или просто файл)
```

### Python-бэкенд (опционально)

```python
# server.py — минимальный FastAPI для обновления данных
from fastapi import FastAPI
import json, subprocess

app = FastAPI()

@app.get("/api/data")
def get_data():
    with open("data/roadmap.json") as f:
        return json.load(f)

@app.post("/api/sync")
def sync():
    subprocess.run(["git", "pull", "--rebase"])
    return {"status": "ok"}
```

### Cron для PRTG

```bash
# /etc/cron.d/roadmap-prtg
0 */6 * * * cd /opt/roadmap && python3 scripts/sync_certificates.py
```
