// Тимчасовий модуль перевірок чистих функцій.
// Виконується в Node.js командою npm run checks і видаляється перед фінальним комітом.
// Якщо у виводі немає рядків Assertion failed, усі перевірки пройдено.
import { destinations } from './data.js';
import { isCardAction } from './actions.js';
import { DEFAULT_STATE, readFilterState } from './filters.js';
import { isCategory, isCategoryFilter, isMonth, isSortKey } from './guards.js';
import { normalizeSpaces, parseOptionalNumber, readAllText, readItemId, readText } from './form-values.js';
import {
    calculateStats,
    countByCategory,
    filterByQuery,
    lookupItem,
    normalize,
} from './collection.js';
import { DESTINATION_FORMS, formatCategory, pluralize } from './format.js';
import { minTrimmedLength, validateNotInFuture, validateTitleUnique } from './validators.js';
import type { ValidationContext } from './types/validation.js';
 
const TODAY = '2026-12-09';
 
function createContext(currentId: string | null): ValidationContext {
    return { items: destinations, currentId, today: TODAY, values: {} };
}
 
function checkCollection(): void {
    console.assert(normalize('  КіОТО  ') === 'кіото', 'normalize прибирає пробіли й регістр');
    console.assert(
        filterByQuery(destinations, '  кіОТо ').length === 1,
        'пошук не залежить від регістру й пробілів на краях',
    );
    console.assert(
        filterByQuery(destinations, '').length === destinations.length,
        'порожній запит повертає весь каталог',
    );
    console.assert(
        filterByQuery(destinations, 'кіото') !== destinations,
        'фільтрація повертає новий масив, а не вхідний',
    );
 
    const empty = calculateStats([]);
    console.assert(
        empty.count === 0 && empty.average === null && empty.min === null && empty.max === null,
        'статистика порожнього масиву дає null, а не NaN чи Infinity',
    );
 
    const counts = countByCategory(destinations);
    console.assert(counts.africa === 0, 'регіон без напрямків має нуль, а не відсутній ключ');
    console.assert(
        counts.europe + counts.asia + counts['north-america'] + counts.africa === destinations.length,
        'сума за регіонами дорівнює кількості напрямків',
    );
}
 
function checkLookup(): void {
    const found = lookupItem(destinations, 'kyoto');
    console.assert(
        found.status === 'found' && found.item.id === 'kyoto',
        'lookupItem знаходить наявний напрямок',
    );
 
    const missing = lookupItem(destinations, 'x9');
    console.assert(
        missing.status === 'not-found' && missing.id === 'x9',
        'для невідомого ідентифікатора повертається not-found із самим значенням',
    );
 
    const empty = lookupItem(destinations, null);
    console.assert(
        empty.status === 'not-found' && empty.id === null,
        'відсутній параметр адреси теж дає not-found',
    );
}
 
function checkFormat(): void {
    console.assert(pluralize(1, DESTINATION_FORMS) === 'напрямок', 'pluralize для 1');
    console.assert(pluralize(2, DESTINATION_FORMS) === 'напрямки', 'pluralize для 2');
    console.assert(pluralize(5, DESTINATION_FORMS) === 'напрямків', 'pluralize для 5');
    console.assert(pluralize(11, DESTINATION_FORMS) === 'напрямків', 'pluralize для 11');
    console.assert(pluralize(21, DESTINATION_FORMS) === 'напрямок', 'pluralize для 21');
    console.assert(
        pluralize(1.5, DESTINATION_FORMS) === 'напрямку',
        'дробове число дає категорію other',
    );
 
    console.assert(formatCategory('europe') === 'Європа', 'підпис регіону europe');
    console.assert(formatCategory('asia') === 'Азія', 'підпис регіону asia');
    console.assert(formatCategory('north-america') === 'Північна Америка', 'підпис регіону north-america');
    console.assert(formatCategory('africa') === 'Африка', 'підпис регіону africa');
}
 
function checkValidators(): void {
    const context = createContext(null);
    const minThree = minTrimmedLength(3);
    console.assert(minThree('  Ро  ', context) !== '', 'пробіли на краях не рахуються як символи');
    console.assert(minThree('Рим', context) === '', 'рівно три символи проходять');
    console.assert(minThree('', context) === '', 'порожнє значення перевіряє required, а не довжина');
 
    console.assert(
        validateTitleUnique('кІоТо, Японія', createContext(null)) !== '',
        'дублікат назви виявляється без урахування регістру',
    );
    console.assert(
        validateTitleUnique('Кіото, Японія', createContext('kyoto')) === '',
        'напрямок, який редагують, не вважається дублікатом сам себе',
    );
    console.assert(
        validateTitleUnique('Ліма, Перу', createContext(null)) === '',
        'нова назва проходить перевірку унікальності',
    );
 
    console.assert(
        validateNotInFuture('2026-12-10', createContext(null)) !== '',
        'дата після сьогодні з контексту не приймається',
    );
    console.assert(
        validateNotInFuture(TODAY, createContext(null)) === '',
        'сьогоднішня дата приймається',
    );
}
 
// FormData будується з об'єкта: рядок дає одне значення, масив – групу значень
function toFormData(fields: Readonly<Record<string, string | readonly string[]>>): FormData {
    const data = new FormData();
    for (const [name, value] of Object.entries(fields)) {
        for (const part of typeof value === 'string' ? [value] : value) {
            data.append(name, part);
        }
    }
    return data;
}
 
function checkGuards(): void {
    console.assert(isCategory('europe'), 'isCategory приймає наявний регіон');
    console.assert(!isCategory('Europe'), 'isCategory не приймає інший регістр');
    console.assert(!isCategory(''), 'isCategory не приймає порожній рядок');
    console.assert(!isCategory('all'), 'значення «усі регіони» не є регіоном моделі');
 
    console.assert(isCategoryFilter('all'), 'isCategoryFilter приймає значення «усі»');
    console.assert(isCategoryFilter('asia'), 'isCategoryFilter приймає регіон');
    console.assert(!isCategoryFilter('ALL'), 'isCategoryFilter не приймає інший регістр');
 
    console.assert(isSortKey('price-asc'), 'isSortKey приймає наявний ключ');
    console.assert(!isSortKey('Price-Asc'), 'isSortKey не приймає інший регістр');
    console.assert(!isSortKey(''), 'isSortKey не приймає порожній рядок');
 
    console.assert(isMonth(12), 'isMonth приймає дванадцятий місяць');
    console.assert(!isMonth(0) && !isMonth(13) && !isMonth(1.5), 'isMonth відхиляє числа поза переліком');
}
 
function checkFormValues(): void {
    console.assert(parseOptionalNumber('') === null, 'порожній рядок дає null, а не 0');
    console.assert(parseOptionalNumber('   ') === null, 'рядок із пробілів дає null');
    console.assert(parseOptionalNumber('abc') === null, 'нечисловий рядок дає null, а не NaN');
    console.assert(parseOptionalNumber(' 12.5 ') === 12.5, 'число з пробілами на краях розбирається');
 
    console.assert(normalizeSpaces('  Рим   Італія ') === 'Рим Італія', 'пробіли стискаються');
 
    const data = toFormData({ title: 'Рим', months: ['3', '4'] });
    console.assert(readText(data, 'title') === 'Рим', 'readText читає текстове поле');
    console.assert(readText(data, 'absent') === '', 'відсутнє поле дає порожній рядок, а не "null"');
    console.assert(readAllText(data, 'months').length === 2, 'readAllText читає групу значень');
    console.assert(readAllText(data, 'absent').length === 0, 'відсутня група дає порожній масив');
 
    console.assert(readItemId('?id=kyoto') === 'kyoto', 'readItemId читає параметр id');
    console.assert(readItemId('') === null, 'відсутній параметр id дає null');
}
 
function checkFilters(): void {
    console.assert(isCardAction('favorite'), 'isCardAction приймає наявну дію');
    console.assert(!isCardAction('Favorite'), 'isCardAction не приймає інший регістр');
    console.assert(!isCardAction(undefined), 'isCardAction відхиляє undefined (немає data-action)');
    console.assert(!isCardAction(''), 'isCardAction відхиляє порожній рядок');
 
    const forged = readFilterState(toFormData({ query: 'рим', category: 'juice', sort: 'random' }));
    console.assert(
        forged.category === DEFAULT_STATE.category && forged.sort === DEFAULT_STATE.sort,
        'підроблені значення категорії й сортування замінюються значеннями за замовчуванням',
    );
    console.assert(forged.query === 'рим', 'пошуковий запит зберігається');
 
    const empty = readFilterState(new FormData());
    console.assert(
        empty.query === '' && empty.category === 'all' && empty.sort === 'title-asc',
        'порожній FormData дає стан за замовчуванням, а не рядки "null"',
    );
 
    const valid = readFilterState(toFormData({ query: '', category: 'asia', sort: 'price-desc' }));
    console.assert(
        valid.category === 'asia' && valid.sort === 'price-desc',
        'коректні значення проходять без змін',
    );
}
 
function main(): void {
    checkCollection();
    checkLookup();
    checkFormat();
    checkValidators();
    checkGuards();
    checkFormValues();
    checkFilters();
    console.log('checks.ts: перевірки виконано');
}
 
main();
 