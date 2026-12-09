// тимчасові перевірки, перед комітом файл видаляється
import { destinations } from './data.js';
import {
    applyFilters,
    calculateStats,
    compareByPriceAsc,
    compareByTitle,
    countByCategory,
    filterByQuery,
} from './collection.js';
import { DEFAULT_STATE, normalizeState } from './filters.js';
 
const ids = (items) => items.map((item) => item.id).join(',');
const titles = (items) => items.map((item) => item.title).join(',');
 
// пошук: регістр і пробіли
console.assert(ids(filterByQuery(destinations, '  КІОТО ')) === 'kyoto', 'пошук без регістру й пробілів');
console.assert(filterByQuery(destinations, 'гейзер').some((d) => d.id === 'reykjavik'), 'пошук в описі');
console.assert(filterByQuery(destinations, '').length === destinations.length, 'порожній запит');
console.assert(filterByQuery(destinations, 'немаєтакого').length === 0, 'запит без збігів');
 
// абетка: Г, Ґ, Д та Е, Є, Ж
const letters = (words) => words.map((title) => ({ title }));
console.assert(titles(letters(['Дніпро', 'Ґданськ', 'Гамбург']).toSorted(compareByTitle)) === 'Гамбург,Ґданськ,Дніпро', 'Г, Ґ, Д');
console.assert(titles(letters(['Житомир', 'Єрусалим', 'Еймсбері']).toSorted(compareByTitle)) === 'Еймсбері,Єрусалим,Житомир', 'Е, Є, Ж');
console.assert(titles(letters(['Їглава', 'Інсбрук', 'Йорк', 'Ізмір']).toSorted(compareByTitle)) === 'Ізмір,Інсбрук,Їглава,Йорк', 'І, Ї, Й');
 
// вихідний масив не змінюється
const before = ids(destinations);
applyFilters(destinations, { query: '', category: 'all', sort: 'price-desc' });
applyFilters(destinations, { query: 'місто', category: 'europe', sort: 'date-desc' });
console.assert(ids(destinations) === before, 'applyFilters не змінює вихідний масив');
 
// стабільність: Рим і Інсбрук мають бюджет 150, порядок як у даних
const same = destinations.toSorted(compareByPriceAsc).filter((d) => d.price === 150);
console.assert(ids(same) === 'rome,innsbruck', 'стабільне сортування');
 
// статистика порожнього масиву
const empty = calculateStats([]);
console.assert(empty.count === 0 && empty.average === null && empty.min === null && empty.max === null, 'статистика порожнього масиву');
const all = calculateStats(destinations);
console.assert(all.min === 60 && all.max === 250 && all.count === 12, 'статистика всіх напрямків');
 
// регіон без напрямків
console.assert(countByCategory(destinations, ['europe', 'africa']).africa === 0, 'countByCategory для Африки');
 
// недопустимі значення з адреси
console.assert(normalizeState({ category: 'mars', sort: 'x' }).sort === DEFAULT_STATE.sort, 'перевірка стану');
 
console.log('checks.js: перевірки виконано');
 