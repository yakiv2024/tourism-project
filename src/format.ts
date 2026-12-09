// Чисті функції форматування: отримують значення через параметри,
// повертають рядок і не звертаються до DOM.
import type { Month, Region } from './types/destination.js';
 
const LOCALE = 'uk-UA';
 
const priceFormat = new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
});
 
const dateFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long', timeZone: 'UTC' });
const monthFormat = new Intl.DateTimeFormat(LOCALE, { month: 'long', timeZone: 'UTC' });
const temperatureFormat = new Intl.NumberFormat(LOCALE, { style: 'unit', unit: 'celsius' });
const precipitationFormat = new Intl.NumberFormat(LOCALE, { style: 'unit', unit: 'millimeter' });
const pluralRules = new Intl.PluralRules(LOCALE);
 
// Українська мова використовує чотири категорії з шести можливих.
export interface PluralForms {
    one: string;
    few: string;
    many: string;
    other: string;
}
 
export const DESTINATION_FORMS: PluralForms = {
    one: 'напрямок',
    few: 'напрямки',
    many: 'напрямків',
    other: 'напрямку',
};
 
export function formatPrice(value: number): string {
    return priceFormat.format(value);
}
 
// '2026-02-14' → «14 лютого 2026 р.»; timeZone: 'UTC' не дає дню зсунутися
export function formatDate(isoDate: string): string {
    return dateFormat.format(new Date(isoDate));
}
 
// 4 → «Квітень»: назву місяця дає Intl, без власного масиву назв
export function formatMonth(month: Month): string {
    const name = monthFormat.format(new Date(Date.UTC(2026, month - 1, 1)));
    return name.charAt(0).toUpperCase() + name.slice(1);
}
 
export function formatTemperature(value: number): string {
    return temperatureFormat.format(value);
}
 
export function formatPrecipitation(value: number): string {
    return precipitationFormat.format(value);
}
 
// Вичерпна перевірка: якщо до REGIONS додати регіон, гілка default
// перестане компілюватися й назве пропущене значення.
export function formatCategory(category: Region): string {
    switch (category) {
        case 'europe':
            return 'Європа';
        case 'asia':
            return 'Азія';
        case 'north-america':
            return 'Північна Америка';
        case 'africa':
            return 'Африка';
        default: {
            const unknown: never = category;
            return unknown;
        }
    }
}
 
export function formatAvailability(inStock: boolean): string {
    return inStock ? 'Відкрито для туристів' : 'Тимчасово недоступно';
}
 
// select повертає будь-яку з шести категорій Unicode, тому 'zero' і 'two'
// обробляє гілка default, а не звернення за індексом.
export function pluralize(count: number, forms: PluralForms): string {
    const rule = pluralRules.select(count);
    switch (rule) {
        case 'one':
        case 'few':
        case 'many':
            return forms[rule];
        default:
            return forms.other;
    }
}
 
export function formatFavoritesCount(count: number): string {
    return `У вибраному ${count} ${pluralize(count, DESTINATION_FORMS)}`;
}
 
// Адреса сторінки деталей: значення кодує searchParams, а не склеювання рядків
export function buildDetailsUrl(id: string, baseHref: string): string {
    const url = new URL('details.html', baseHref);
    url.searchParams.set('id', id);
    return url.href;
}
 
export function formatResultsCount(count: number): string {
    return `Знайдено ${count} ${pluralize(count, DESTINATION_FORMS)}`;
}
 