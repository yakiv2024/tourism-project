import type { ClimateRow, Destination } from './types/destination.js';
import type { LookupResult } from './collection.js';
import { requireElement } from './dom.js';
import {
    formatAvailability,
    formatCategory,
    formatDate,
    formatMonth,
    formatPrecipitation,
    formatPrice,
    formatTemperature,
} from './format.js';
 
function createSpecRow(term: string, value: string | Node): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'specs__row';
    const dt = document.createElement('dt');
    dt.className = 'specs__term';
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.className = 'specs__value';
    dd.append(value);
    row.append(dt, dd);
    return row;
}
 
// ціна в елементі <data>: машинне значення у властивості value
function createPrice(price: number): HTMLDataElement {
    const element = document.createElement('data');
    element.className = 'specs__price';
    element.value = String(price);
    element.textContent = formatPrice(price);
    return element;
}
 
// дата в елементі <time>: машинне значення у властивості dateTime
function createDate(addedAt: string): HTMLTimeElement {
    const element = document.createElement('time');
    element.dateTime = addedAt;
    element.textContent = formatDate(addedAt);
    return element;
}
 
// рядок таблиці клімату, місяць у <th scope="row">
function createClimateRow(entry: ClimateRow): HTMLTableRowElement {
    const row = document.createElement('tr');
    const month = document.createElement('th');
    month.scope = 'row';
    month.textContent = entry.month;
    const temperature = document.createElement('td');
    temperature.className = 'data-table__number';
    temperature.textContent = formatTemperature(entry.temperature);
    const precipitation = document.createElement('td');
    precipitation.className = 'data-table__number';
    precipitation.textContent = formatPrecipitation(entry.precipitation);
    row.append(month, temperature, precipitation);
    return row;
}
 
// заповнює шаблон сторінки деталей
export function createDetails(item: Destination, template: HTMLTemplateElement): HTMLElement {
    const fragment = document.importNode(template.content, true);
    const article = requireElement('.destination', HTMLElement, fragment);
    article.dataset.id = item.id;
    article.dataset.inStock = String(item.inStock);
 
    requireElement('.destination__title', HTMLHeadingElement, article).textContent = item.title;
 
    const image = requireElement('.destination__image', HTMLImageElement, article);
    image.src = item.image;
    image.alt = item.imageAlt;
    requireElement('.destination__caption', HTMLElement, article).textContent = item.imageAlt;
 
    requireElement('.specs', HTMLDListElement, article).append(
        createSpecRow('Регіон', formatCategory(item.category)),
        createSpecRow('Денний бюджет', createPrice(item.price)),
        createSpecRow('Найкращий сезон', formatMonth(item.bestMonth)),
        createSpecRow('Статус', formatAvailability(item.inStock)),
        createSpecRow('Код напрямку', item.itemCode ?? '–'),
        createSpecRow('Додано до каталогу', createDate(item.addedAt)),
    );
 
    requireElement('.destination__description', HTMLParagraphElement, article).textContent = item.description;
    requireElement('.data-table caption', HTMLTableCaptionElement, article)
        .textContent = `Клімат за сезонами: ${item.title}`;
    requireElement('.data-table tbody', HTMLTableSectionElement, article)
        .append(...item.climate.map(createClimateRow));
 
    return article;
}
 
// якщо напрямок не знайдено
export function createNotFound(): HTMLElement {
    const section = document.createElement('section');
    section.className = 'not-found';
    const title = document.createElement('h1');
    title.textContent = 'Позицію не знайдено';
    const text = document.createElement('p');
    text.textContent = 'Такого напрямку немає в каталозі. Перевірте адресу або поверніться до каталогу.';
    const back = document.createElement('p');
    const link = document.createElement('a');
    link.href = 'index.html';
    link.className = 'button button--secondary';
    link.textContent = 'Повернутися до каталогу';
    back.append(link);
    section.append(title, text, back);
    return section;
}
 
// switch за status: у гілці 'not-found' поля item немає, тож звернутися до нього неможливо
export function renderDetails(
    root: HTMLElement,
    result: LookupResult,
    template: HTMLTemplateElement,
): void {
    switch (result.status) {
        case 'found':
            root.replaceChildren(createDetails(result.item, template));
            break;
        case 'not-found':
            root.replaceChildren(createNotFound());
            break;
        default: {
            const unreachable: never = result;
            throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
        }
    }
}
 