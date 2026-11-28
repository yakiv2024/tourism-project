const LOCALE = 'uk-UA';
 
export function normalize(text) {
    return String(text).trim().toLocaleLowerCase(LOCALE);
}
 
// шукає в назві та описі, запит уже нормалізований
function matchesNeedle(item, needle) {
    return normalize(item.title).includes(needle)
        || normalize(item.description).includes(needle);
}
 
export function matchesQuery(item, query) {
    return matchesNeedle(item, normalize(query));
}
 
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '') {
        return items.slice();
    }
    return items.filter((item) => matchesNeedle(item, needle));
}
 
// 'all' означає всі регіони
export function filterByCategory(items, category) {
    if (category === 'all') {
        return items.slice();
    }
    return items.filter((item) => item.category === category);
}
 