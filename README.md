# TOiR «Смены» — архитектура, REST-эскиз, скелет кода и оценка

> Стек: **Next.js 15 (App Router, RSC)** · **TypeScript** · **React 18** · **TanStack Query** · **Zustand** · **Zod** · **Tailwind** · (опц.) **MSW** для моков

---

## 1) План архитектуры и разработки

### Слои и ответственность

```
/app                  # RSC-страницы и layout'ы (server components по умолчанию)
/widgets              # композиции UI-фич под конкретные области страницы (client)
/features             # самостоятельные UX-единицы (client): таблица, фильтры, модалки
/entities             # доменный слой: модели (Zod), tanstack hooks, DTO
/shared               # утилы, http-клиенты, конфиг, хелперы
```

### Потоки данных

```
app/page (RSC)
  └─▶ RegistryWidget (client)
        ├─▶ FiltersFeature (client, Zustand store для q/status/...)
        ├─▶ TableFeature (client) ── uses ──▶ entities/shift/api (TanStack Query)
        ├─▶ CrudModalsFeature (client) ──────▶ entities/shift/api (TanStack Mutation)
        └─▶ Toasts/Confirmations (client, shared/ui)

entities/shift/api ──▶ shared/api/clients/toirClient.fetch()
```

* **Zustand**: локальные UI-состояния (фильтры, сортировка, открытые модалки, выбранные элементы, draft форм).
* **TanStack Query**: доменные данные — таблица смен, карточка смены, состав (members), мутации (create/update/delete/status/members) + кеш, ретеррай, invalidation, оптимистичные апдейты.
* **Zod**: строгая валидация входящих/исходящих DTO.

### Границы server/client

* `/app/.../page.tsx` — **server component** (RSC). Передаёт начальные параметры (например, URLSearchParams) в клиентский виджет.
* `widgets` / `features` — **client components**. Там необходимы состояние (Zustand), эффекты, обработчики, TanStack Query hooks.
* `shared/api/clients` — Запросы можно вызывать из server actions или из клиентских hooks через `entities`.

### Ключевые решения

* **Кеш-ключи**: `['shift','list', queryParams]`, `['shift', id]`, `['shift','members', id]`.
* **Оптимистичные апдейты**: смена статуса, удаление, добавление участника. В откате восстанавливаем список.
* **Пагинация**: серверная (page/pageSize/sort). Клиент хранит свои фильтры в Zustand (сохранение в URL — через widget).
* **Ошибки**: единый формат `HttpError { status, code, message, details? }`.
* **Конкурентность**: поддержка условного обновления — `If-Match: <etag>` или `If-Unmodified-Since: <updatedAt>`; в примере — через `If-Unmodified-Since` (см. REST-эскиз).

### Потенциальные bottlenecks

* N+1 при подгрузке состава для каждой строки — решается lazy-панелью/драйвером детальной карточки; batch-запросом `/members?shiftIds=...` 
* Большие списки — виртуализация таблицы (когда потребуется), дебаунс поиска, кеширование фильтров в URL/LocalStorage.

---

## 2) Скелет проекта (папки/файлы)

```tsx
src/
  app/
    /toir/shifts/
      page.tsx
      layout.tsx
  widgets/
    toir/
      shifts/
        RegistryWidget.tsx
  features/
    toir/
      shifts/
        filters/
          model.ts
          Filters.tsx
        table/
          Table.tsx
        modals/
          CreateEditModal.tsx
          ConfirmDeleteModal.tsx
          ChangeStatusDialog.tsx
  entities/
    shift/
      model.ts
      api.ts
      map.ts
  shared/
    ui/
      Table.tsx
      Button.tsx
      Input.tsx
      Select.tsx
      Dialog.tsx
      Badge.tsx
      Form.tsx
      Textarea.tsx
      EmptyState.tsx
      ToastProvider.tsx
    api/
      clients/
        base.ts
        toirClient.ts
    hooks/
      useDebouncedValue.ts
    lib/
      queryKeys.ts
      types.ts
      formatters.ts
      env.ts
    styles/
      globals.css
```

---

### Эндпоинты

```
GET    /api/toir/shifts
  query: q?, status?, unit?, orgNodeId?, page?, pageSize?, sort?
  200 → { items: Shift[], page, pageSize, total }

POST   /api/toir/shifts
  body: ShiftBase (+опц. status)
  201 → Shift   | 400 ValidationError | 409 Conflict

GET    /api/toir/shifts/:id
  200 → Shift   | 404 NotFound

PATCH  /api/toir/shifts/:id
  headers: If-Unmodified-Since?: ISODate
  body: Partial<ShiftBase> & { status?: ShiftStatus }
  200 → Shift   | 400 ValidationError | 404 NotFound | 409 Conflict

DELETE /api/toir/shifts/:id
  204 →         | 404 NotFound | 409 Conflict 

POST   /api/toir/shifts/:id/status
  body: { status: ShiftStatus, closedAt?: ISODate|null }
  200 → Shift   | 400 | 404 | 409

POST   /api/toir/shifts/:id/members
  body: { userId: UUID, role: string }
  201 → ShiftMember | 400 | 404 | 409

DELETE /api/toir/shifts/:id/members/:memberId
  204 →         | 404
```

### Формат ошибок

```json
{
  "status": 409,
  "code": "shift.conflict",
  "message": "Shift with code already exists",
  "details": { "field": "code" }
}
```

Валидационные ошибки (422/400):

```json
{
  "status": 400,
  "code": "validation",
  "message": "Invalid payload",
  "details": {
    "name": "Required",
    "code": "Must be <= 32 chars"
  }
}
```

---


## Оценка в часах

| Блок                                                           | Объём     | Оценка                      |
| -------------------------------------------------------------- | --------- | --------------------------- |
| Проработка доменной модели (Zod), контрактов, маппинг          | 0.5–1 дн  | **4–6 ч**                   |
| HTTP-клиент, обработка ошибок, env-конфиг                      | простой   | **2 ч**                     |
| TanStack hooks (list/item/create/update/delete/status/members) | 6–8 хуков | **6–8 ч**                   |
| Zustand сторы (фильтры/модалки), синхронизация URL             | средне    | **3–4 ч**                   |
| Таблица: пагинация/сорт/поиск, пустые состояния                | средне    | **4–6 ч**                   |
| Формы: создать/редактировать, валидация, toasts                | средне    | **5–7 ч**                   |
| Диалоги подтверждения статуса/удаления                         | просто    | **2–3 ч**                   |
| Карточка смены (детали + members CRUD)                         | средне    | **6–8 ч**                   |
| Полировка UI (Tailwind, shared/ui)                             | средне    | **3–5 ч**                   |
| Моки MSW (опционально)                                         | небольшой | **2–3 ч**                   |
| **Итого ориентир**                                             |           | **37–52 ч** (5–7 раб. дней) |



---

## Главные подводные камни и как их избежать

* **Дублирование источников правды**: все запросы и схемы только в `entities`. UI не знает о URL API.
* **Гонки обновлений**: использовать `If-Unmodified-Since`/`updatedAt` и корректно обрабатывать `409`.
* **Рост сложности фильтров**: нормализовать query через Zod, хранить в одном Zustand-сторе, не плодить локальные стейты.
* **Производительность списка**: дебаунс поиска, пагинация на сервере, опц. виртуализация.
* **Валидация**: всегда пропускать входящие и исходящие DTO через Zod в `entities`.


## Короткий чеклист

* Все клиентские переменные с префиксом `NEXT_PUBLIC_`.
* Секреты читаем только на сервере; есть `.env.example`.
* Клиенту нужны новые значения env → делаем ребилд.
* CDN: кэшируем `/_next/static/*`, `/_next/image*`, `/public/*`
* Не кэшируем динамику/API по умолчанию.


### `Прошу учесть, что вопреки нехватки времени часть кодов сгенерирована с помощью ИИ`