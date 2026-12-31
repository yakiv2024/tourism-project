# Словник полів моделі туристичного напрямку
 
Назви в колонці `name` стабільні. Їх без змін використовують розмітка форм, модуль даних `js/data.js`, валідація JavaScript, типи TypeScript і ключі JSON під час обміну з API.
 
| Поле | name | Тип даних | Тип TypeScript | Елемент форми | Обмеження |
|---|---|---|---|---|---|
| Ідентифікатор | `id` | рядок | `readonly string` | hidden | Унікальний, латиниця й дефіс; параметр `id` у `details.html?id=…` |
| Назва напрямку | `title` | рядок | `string` | text | required, minlength 3, maxlength 100 |
| Категорія (регіон) | `category` | рядок | `Region` | select | required: `europe`, `asia`, `north-america`, `africa` |
| Денний бюджет, $ | `price` | число | `number` | number | required, min 1, max 10000, step 1 |
| Дата додавання | `addedAt` | дата РРРР-ММ-ДД | `string` | date | required, min 2024-01-01, max 2027-12-31 |
| Найкращий місяць | `bestMonth` | ціле число | `Month` | – | 1–12, перший з `bestMonths` **(нове в ЛР8)** |
| Найкращі місяці | `bestMonths` | масив цілих чисел | `readonly Month[]` | група checkbox | щонайменше один місяць; у даних з ЛР11 |
| Доступність для туристів | `inStock` | логічне | `boolean` | checkbox | value="true"; знятий прапорець не надсилається |
| Код напрямку | `itemCode` | рядок | `string \| null` | text | Необов'язкове, pattern `[A-Z]{2}-[0-9]{3}`, maxlength 6 |
| Зображення | `image` | URL | `string` | url | Фото шириною 800 px |
| Зменшене зображення | `imageSmall` | URL | `string` | url | Фото шириною 320 px для `srcset` **(нове в ЛР8)** |
| Альтернативний текст | `imageAlt` | рядок | `string` | text | required, описує вміст фото, а не назву **(нове в ЛР8)** |
| Посилання на карту | `mapUrl` | URL | `string \| undefined` | – | Необов'язкове; адреса проходить через `toSafeUrl`, дозволені лише `https:` і `http:` **(нове в ЛР20)** |
| Широта | `latitude` | число | `number \| undefined` | – | Необов'язкове; від -90 до 90, інакше не виводиться **(нове в ЛР20)** |
| Довгота | `longitude` | число | `number \| undefined` | – | Необов'язкове; від -180 до 180, інакше не виводиться **(нове в ЛР20)** |
| Опис | `description` | рядок | `string` | textarea | required, minlength 10, maxlength 500 |
| Клімат за сезонами | `climate` | масив об'єктів | `readonly ClimateRow[]` | – | Рядки таблиці на сторінці деталей **(нове в ЛР8)** |
 
## Вкладений масив `climate`
 
| Поле | name | Тип даних | Тип TypeScript | Обмеження |
|---|---|---|---|---|
| Місяць | `month` | рядок | `string` | Назва місяця, заголовок рядка таблиці |
| Середня температура, °C | `temperature` | число | `number` | Може бути від'ємним |
| Опади, мм | `precipitation` | число | `number` | min 0 |
 
## Призначення полів
 
- `id` — ідентифікатор напрямку; за ним сторінка деталей знаходить позицію.
- `title` — назва міста та країни.
- `category` — географічний регіон; на картці виводиться назвою «Європа», «Азія», «Північна Америка», «Африка»; регіон «Африка» поки не має напрямків.
- `price` — орієнтовний денний бюджет туриста в доларах; форматується через `Intl.NumberFormat`.
- `addedAt` — дата додавання напрямку до каталогу; форматується через `Intl.DateTimeFormat`.
- `bestMonth` — номер найкращого місяця для подорожі; назва місяця береться з `Intl.DateTimeFormat`.
- `inStock` — доступність напрямку для туристів; на картці стає атрибутом `data-in-stock`.
- `itemCode` — додатковий код туристичного напрямку у форматі JP-001.
- `image`, `imageSmall` — велике та зменшене фото напрямку.
- `imageAlt` — альтернативний текст фото.
- `mapUrl` — посилання на карту; на сторінці деталей виводиться посиланням «Показати на карті», якщо `toSafeUrl` визнав адресу безпечною.
- `latitude`, `longitude` — координати напрямку; виводяться рядком «Координати» лише тоді, коли обидва значення є числами в допустимих межах.
- `description` — опис напрямку; на картці схований до натискання «Показати опис».
- `climate` — кліматичні показники за сезонами для таблиці на сторінці деталей.
 
## Типи TypeScript (ЛР11)
 
Модель записана типами в `src/types/destination.ts`. Переліки зберігаються масивами `as const`, а типи-об'єднання виводяться з них, тому набір значень описаний один раз:
 
- `REGIONS` → `Region` — регіони `europe`, `asia`, `north-america`, `africa`;
- `MONTHS` → `Month` — об'єднання числових літералів від 1 до 12;
- `ClimateRow` — рядок таблиці клімату;
- `Destination` — напрямок каталогу;
- `NewDestination = Omit<Destination, 'id'>` — новий напрямок, ще без ідентифікатора.
 
Стан каталогу описано в `src/types/filter-state.ts` (`SORT_KEYS`, `SortKey`, `FilterState`, `DEFAULT_STATE`, `Comparator<T>`), а контекст валідації — у `src/types/validation.ts` (`ValidationContext`, `Validator`, `GroupValidator`).
 
Типи описують форму даних, а не допустимі значення: `price: number` не знає про межі від 1 до 10000. Ці обмеження лишаються в атрибутах форми й у правилах валідації з ЛР10.
 
## Використання полів
 
Форма додавання розміщується на сторінці `admin.html`, форма редагування — на `admin-edit.html` з тими самими назвами полів.
 
З ЛР8 картки каталогу й сторінка деталей будуються з масиву `destinations` у модулі `js/data.js`.
 
З ЛР9 назви полів форми фільтрів (`query`, `category`, `sort`) є ключами об'єкта стану каталогу.
 
## Правила валідації (ЛР10)
 
Вбудовані обмеження записані в розмітці й працюють без JavaScript. Власні правила – чисті функції з `js/validators.js`, зібрані в об'єкт `ADMIN_RULES` за атрибутами `name`.
 
### Форма адміністратора (`admin.html`, `admin-edit.html`)
 
| name | Вбудовані обмеження | Власні правила |
|---|---|---|
| `title` | required, minlength 3, maxlength 100 | щонайменше 3 символи після trim; унікальна назва після нормалізації, редагований напрямок не дублікат сам себе |
| `category` | required | – |
| `price` | required, min 1, max 10000, step 1 | більше нуля |
| `addedAt` | required, min 2024-01-01, max 2027-12-31 | не в майбутньому (сьогоднішня дата в `context.today`) |
| `bestMonths` | – | щонайменше один місяць у групі прапорців |
| `image` | type="url" | – |
| `imageAlt` | required, minlength 5, maxlength 150 | щонайменше 5 символів після trim |
| `description` | required, minlength 10, maxlength 500 | щонайменше 10 символів після trim |
| `inStock` | – | – |
| `itemCode` | pattern `[A-Z]{2}-[0-9]{3}`, maxlength 6 | залежність: обов'язковий, якщо позначено `inStock` |
 
### Форма відгуку (`details.html`)
 
| name | Вбудовані обмеження | Власні правила |
|---|---|---|
| `authorName` | minlength 2, maxlength 80 | щонайменше 2 символи після trim, якщо заповнено |
| `email` | required, type="email", maxlength 80 | – |
| `phone` | pattern `\+380[0-9]{9}`, maxlength 13 | перевіряється лише заповнене поле |
| `tripStart` | required, type="date" | дата в майбутньому |
| `tripEnd` | required, type="date" | залежність: пізніше за `tripStart` |
| `persons` | required, min 1, max 20, step 1 | – |
| `rating` | required (група radio) | «Оберіть оцінку подорожі» біля групи |
| `tripType` | maxlength 40 | – |
| `comment` | required, minlength 10, maxlength 500 | не порожній і щонайменше 10 символів після trim |
| `consent` | required | – |
 
Ці самі правила мають бути повторені на сервері в ЛР15: клієнтську перевірку можна вимкнути в DevTools.
 