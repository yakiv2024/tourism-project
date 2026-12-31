# Безпека клієнта: джерела даних і місця виводу
 
Документ описує, звідки до сторінок потрапляють зовнішні дані, які перевірки вони проходять і де виводяться. Це основа для правил ESLint, функції `toSafeUrl` і політики CSP з наступних комітів.
 
## Модель загрози
 
Сайт статичний, сервера з власною логікою немає. Дані зберігає `json-server`, який не перевіряє тіло запиту, тому будь-який рядок, записаний у `db.json`, вважається недовіреним. Основний ризик – міжсайтовий скриптинг (XSS) у DOM: рядок із даних, адреси чи сховища потрапляє в розмітку або в адресний атрибут і виконується як код.
 
| Вид XSS | Звідки береться рядок | Приклад у проєкті |
|---|---|---|
| Збережений | API, `localStorage` | назва напрямку з тегом `<img onerror>` у `db.json` |
| Відбитий | параметри адреси | `?category=<script>`, `?id=<img>` |
| Заснований на DOM | будь-який рядок, записаний у `innerHTML` | помилка в коді виводу, а не в даних |
 
## Джерела зовнішніх даних
 
| Джерело | Що надходить | Модуль, що читає | Функція перевірки | Куди виводиться |
|---|---|---|---|---|
| API `json-server` (напрямки) | об'єкти `Destination`, сторінки списку | `src/http-service.ts`, `src/parse.ts` | `parsePageResponse`, `parseOne`, `isDestination`, `isClimateRow` | картка, сторінка деталей, таблиця адмінки, список плану |
| API `json-server` (відгуки) | об'єкти `Review` | `src/http-service.ts`, `src/parse.ts` | `parseList`, `isReview` | блок відгуків на сторінці деталей |
| Вбудовані дані (режим `mock`) | `src/data.ts`, `src/reviews-data.ts` | `src/mock-service.ts` | перевірка типами TypeScript під час збірки | ті самі місця, що й API |
| Параметри адреси каталогу | `query`, `q`, `category`, `sort`, `page` | `src/catalog-query.ts`, `src/main.ts` | `readCatalogQuery`, `isCategoryFilter`, `isSortKey`, `parsePage`, обмеження довжини пошуку | поле пошуку, випадний список, виділення збігів, адреса запиту до API |
| Параметр адреси `id` | ідентифікатор напрямку | `src/form-values.ts` | значення не виводиться, а передається в запит через `encodeURIComponent` або `searchParams` | запит до API; для неіснуючого `id` показується стан «Позицію не знайдено» |
| Параметр адреси `notice` | код повідомлення | `src/notice.ts` | `isNotice`: допустимі лише ключі `NOTICES` | текст береться з власного словника, а не з адреси |
| Параметри адреси `source`, `delay`, `failureRate` | налагоджувальні налаштування | `src/config.ts`, `src/mock-service.ts` | `readDataSource` (лише `api` або `mock`), `readMockOptions` (числа в межах) | не виводяться, змінюють лише поведінку сервісу |
| `localStorage` | обране, план, тема | `src/storage.ts` | `parseFavorites`, `parsePlan`, `parseTheme`, `isStringArray`, `isTheme` | кнопки обраного, список плану, атрибут теми |
| Форми | пошук, відгук, створення й редагування напрямку | `src/form-validation.ts`, `src/validators.ts`, `src/form-data.ts` | правила валідації з ЛР10 | повідомлення про помилки, картки, повідомлення про успіх |
 
Посилання й адреси зображень приходять із даних (`image`, `imageSmall`), але `isDestination` перевіряє лише те, що це рядок. Схему адреси він не перевіряє, тому для цих полів потрібна окрема функція `toSafeUrl` (ЛР20, коміт 3).
 
## Місця виводу
 
| Місце виводу | Модуль | Дані | Безпечний спосіб |
|---|---|---|---|
| Назва й опис картки | `src/card.ts` | `title`, `description` | `textContent`, `replaceChildren` з вузлами |
| Виділення збігу в назві | `src/highlight.ts` | пошуковий рядок | текстові вузли й елемент `<mark>`, створений через `createElement` |
| Заголовок, підпис, опис, таблиця клімату на сторінці деталей | `src/details.ts`, `src/details-view.ts` | `title`, `imageAlt`, `description`, `climate` | `textContent`, створення елементів, `append` |
| Рядки таблиці адмінки | `src/admin-table.ts` | `title`, `category`, `price` | `createElement`, `textContent` |
| Список плану подорожі | `src/plan-view.ts` | назви напрямків | `textContent` |
| Повідомлення про стан і успіх | `src/notice.ts`, `src/feedback.ts`, `src/dom.ts` | текст зі словника, ім'я автора відгуку | `textContent` |
| Список помилок форми | `src/form-validation.ts` | тексти правил | `createElement`, `textContent`; `href` формується як `#` + власний `id` |
| Посилання на деталі | `src/card.ts`, `src/format.ts` | `id` | `buildDetailsUrl`: `new URL` і `searchParams.set`, значення кодується автоматично |
| Адреса зображень | `src/card.ts`, `src/details.ts`, `src/image-sources.ts` | `image`, `imageSmall`, `id` | для адаптивних зображень шлях будується з `encodeURIComponent(id)`; поле `image` піде через `toSafeUrl` (коміт 3) |
| Атрибути `data-*` | `src/card.ts`, `src/details.ts` | `id`, `category`, `title`, `inStock` | властивість `dataset`, значення завжди рядок |
| Стилі | `src/card.ts`, `src/motion.ts` | індекс, ім'я переходу | `style.setProperty`, `style.viewTransitionName`; число й екранований через `CSS.escape` рядок |
 
## Результат пошуку небезпечних API
 
Пошук по каталогу `src` і кореневих файлах проєкту не знаходить:
 
- присвоєння `innerHTML` і `outerHTML`;
- виклики `insertAdjacentHTML`, `document.write`, `document.writeln`;
- `eval` і `new Function`;
- `setTimeout` та `setInterval` з рядком замість функції (усі виклики в `src/delay.ts` і `src/debounce.ts` передають функцію).
 
`innerHTML` зустрічається лише в тестах (`tests/dom.test.ts`, `tests/dom-fixtures.ts`, `tests/form-validation.test.ts`, `tests/plan-view.test.ts`), де він готує фікстури з власних літералів, а не з зовнішніх даних. У `tests/dom.test.ts` є ще й читання `mark.innerHTML` для перевірки результату; правило ESLint його не зачепить, бо забороняє лише присвоєння.
 
## Висновок і наступні кроки
 
Поточний код виводить усі зовнішні рядки як текст, тому XSS через вміст полів `title`, `description`, `imageAlt` неможливий. Залишаються три прогалини, які закривають наступні коміти:
 
1. Захист від повернення небезпечних API в код: правило ESLint `no-restricted-syntax` (коміт 2).
2. Поля даних, що потрапляють в адресні атрибути (`image`, `imageSmall`, посилання на карту): функція `toSafeUrl` і перевірка координат (коміт 3).
3. Друга лінія захисту, якщо перші дві помилково пропустять вставку: політика CSP без `'unsafe-inline'` (коміт 4).
 