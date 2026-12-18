# Архитектура зависимостей

Краткие правила для работы: [.claude/rules/architecture.md](../.claude/rules/architecture.md). Здесь объяснено, за что отвечает каждая часть и что она отдаёт наружу.

## Части

```mermaid
flowchart TD
  APP[app<br/>маршруты Next.js] --> CLIENT[client<br/>интерфейс, FSD]
  APP --> SERVER[server<br/>логика и данные]
  CLIENT --> COMMON[common<br/>контракты]
  SERVER --> COMMON
  APP --> COMMON
  CLIENT -. HTTP, не импорт .-> APP
```

`client` и `server` связаны только через HTTP и схемы в `common`. Если схема изменилась, проверка типов покажет ошибку с обеих сторон.

## Границы ответственности

| Часть | Отвечает за | Не делает |
|---|---|---|
| `app` | Адреса, cookie, коды ответов, соединение частей | Расчёты, SQL, вёрстку плиток |
| `client` | Экран, действия, подбор новостей, тексты развлечений | Не решает, что сохранить можно, а что нельзя |
| `server/services` | Сценарии: вытянуть карту, собрать новости, отметить привычку | Не знает про HTTP и SQL |
| `server/repositories` | SQL и перевод строк таблиц в типы `common` | Не принимает решений по правилам |
| `server/database` | Подключение, настройки SQLite, миграции | Не знает о сущностях |
| `server/auth` | Сессии: открыть, найти пользователя по токену, закрыть | Не читает cookie сам |
| `server/jobs` | Расписание | Не содержит логики, вызывает сервис |
| `common` | Схемы запросов и ответов, темы, работа с днями | Не знает, где выполняется |

Проверка данных есть с двух сторон: клиент проверяет ради удобства, сервер ради надёжности. Схема одна, из `common`.

## Внутри server

```mermaid
flowchart TD
  API[app/api] --> S[services]
  API --> AU[auth]
  INS[instrumentation.ts] --> J[jobs]
  INS --> S
  PR[proxy.ts] --> AU
  J --> S
  S --> R[repositories]
  AU --> R
  R --> D[database]
```

Репозиторий соответствует набору данных, который меняется вместе, а не одной таблице: профиль с интересами, отметка новости с её темами. Поэтому транзакция остаётся внутри репозитория, и сервису не нужен доступ к базе.

## Публичные API

Модуль доступен снаружи только через `index.ts`. Остальные его файлы можно менять свободно.

### server

| Модуль | Отдаёт |
|---|---|
| `services/account` | `ensureDemoAccount`, `clearAccount` |
| `services/state` | `getUserState` |
| `services/profile` | `saveProfile` |
| `services/habits` | `createHabit`, `updateHabit`, `deleteHabit`, `markHabit`, `unmarkHabit` |
| `services/tarot` | `drawCard` |
| `services/dice` | `rollDice` |
| `services/feedback` | `saveFeedback`, `removeFeedback`, `resetFeedback` |
| `services/news` | `getNews`, `refreshFeeds` |
| `services/health` | `checkHealth` |
| `auth` | `createSession(userId)`, `findUser(token)`, `deleteSession(token)` |
| `jobs` | `startJobs()` |
| `errors` | `AppError` с кодом ошибки |

`repositories` и `database` это внутренние модули, для `app` они закрыты. Миграции применяет сам `database` при первом подключении. `instrumentation.ts` вызывает `checkHealth()` и `startJobs()`: ошибка в базе видна сразу при старте, а не при первом запросе. `proxy.ts` вызывает только `findUser()`.

### client

| Уровень | Отдаёт | Кому |
|---|---|---|
| `client/app` | Провайдеры, подключение глобальных стилей | `app/layout.tsx` |
| `client/pages/home` | `HomePage` | `app/(routes)/page.tsx` |
| `client/pages/login` | `LoginPage` | `app/(routes)/login/page.tsx` |
| Срез FSD | Компоненты и хуки, нужные выше | Слоям выше |
| `client/shared/<сегмент>` | Элементы интерфейса, запросы, утилиты | Всем слоям |

### common

Импорт по сегментам: `@/common/schemas`, `@/common/types`, `@/common/constants`, `@/common/utils`.

- `schemas`: схемы Zod для запросов и ответов и выведенные из них типы.
- `types`: только типы, у которых нет схемы.
- `constants`: темы новостей, лимиты длины, число карт.
- `utils`: проверка дня, сравнение и сдвиг дней, возраст.

## Где что лежит: спорные случаи

| Код | Место | Почему |
|---|---|---|
| Расчёт возраста | `common/utils` | Клиент показывает, сервер проверяет предел 120 лет |
| Знак зодиака | `client/entities/profile` | Серверу не нужен |
| Формула подбора | `client/features/personalize-news` | Считается только в браузере |
| Темы новостей | `common/constants` | Клиент показывает, сервер назначает |
| Случайная карта и бросок | `server/services` | Результат нельзя подменить с клиента |
| Тексты карт | `client/entities/tarot` | Сервер хранит только номер карты |
| Данные демо-аккаунта | `server/services/account` | Создаются при первом входе, клиенту не нужны |
| Загрузка RSS | `server/services/news` | Часть сценария новостей, больше никому не нужна |
| Выбранный день | `client/features/select-day` | Виджеты берут его оттуда и передают вниз через props |

## Пример: отметить привычку

```text
client/features/mark-habit        нажатие, отметка сразу видна
  → client/shared/api             PUT /api/habits/:id/marks/:day
    → app/api/.../route.ts        схема из common, пользователь через server/auth
      → server/services/habits    день не в будущем, привычка этого пользователя
        → server/repositories     INSERT ... ON CONFLICT DO NOTHING
```

```ts
// client/features/mark-habit/ui/MarkHabitButton.tsx
import type { Habit } from '@/common/schemas'           // можно
import { Button } from '@/client/shared/ui'             // можно: слой ниже
import { useMarkHabit } from '../model/use-mark-habit'  // можно: свой срез

import { markHabit } from '@/server/services/habits'    // нельзя: client → server
import { drawTarot } from '@/client/features/draw-tarot' // нельзя: соседний срез
import { streak } from '@/client/entities/habit/lib/streak' // нельзя: мимо index.ts
```

## Чем проверяется

| Инструмент | Что ловит |
|---|---|
| dependency-cruiser | Запрещённые направления, обход `index.ts`, циклы, порядок внутри `server` и `common` |
| Steiger | Правила FSD в `client` |
| `server-only` в публичных модулях `server` | Попадание серверного кода в сборку браузера |

Все проверки входят в одну команду `npm run check`. Новое правило нужно проверить намеренно неверным импортом: иначе нельзя быть уверенным, что оно работает. Правила этапа 1 так проверены.
