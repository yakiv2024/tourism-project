// перетворення даних форми на об'єкт моделі й заповнення форми з об'єкта
import type { Destination, Month } from './types/destination.js';
import { requireElement, requireElements } from './dom.js';
import { requireField } from './form-fields.js';
import { isCategory, isMonth } from './guards.js';
import {
    normalizeSpaces,
    parseOptionalNumber,
    readAllText,
    readText,
} from './form-values.js';
 
// Фото в формі може бути порожнім, тоді в моделі лишається null,
// а заміну на заглушку виконує код, що показує картку.
export type ParsedItem = Omit<Destination, 'image' | 'imageSmall'> & {
    image: string | null;
    imageSmall: string | null;
};
 
// Розрізнюване об'єднання: у гілці помилки є назва поля, у гілці успіху – об'єкт.
export type ParseResult =
    | { ok: true; item: ParsedItem }
    | { ok: false; field: keyof ParsedItem };
 
export interface ReviewData {
    authorName: string | null;
    email: string;
    phone: string | null;
    tripStart: string;
    tripEnd: string;
    persons: number | null;
    rating: number | null;
    tripType: string | null;
    comment: string;
    consent: boolean;
}
 
// текст біля поля, якщо значення не вдалося розібрати (розмітку могли змінити)
export const PARSE_ERROR_MESSAGE = 'Не вдалося розібрати значення поля. Перевірте його й спробуйте ще раз';
 
function textOrNull(data: FormData, name: string): string | null {
    const text = normalizeSpaces(readText(data, name));
    return text === '' ? null : text;
}
 
// кожне значення групи прапорців перетворюється на число й перевіряється;
// одне неприпустиме значення робить усю групу неприпустимою
export function readMonths(data: FormData): readonly Month[] | null {
    const months: Month[] = [];
    for (const text of readAllText(data, 'bestMonths')) {
        const month = parseOptionalNumber(text);
        if (month === null || !isMonth(month)) {
            return null;
        }
        months.push(month);
    }
    return months;
}
 
// FormData → об'єкт за словником моделі docs/model.md
export function formDataToItem(data: FormData, id: string): ParseResult {
    const category = readText(data, 'category');
    if (!isCategory(category)) {
        return { ok: false, field: 'category' };
    }
    const price = parseOptionalNumber(readText(data, 'price'));
    if (price === null) {
        return { ok: false, field: 'price' };
    }
    const bestMonths = readMonths(data);
    const bestMonth = bestMonths?.[0];
    if (bestMonths === null || bestMonth === undefined) {
        return { ok: false, field: 'bestMonths' };
    }
    return {
        ok: true,
        item: {
            id,
            title: normalizeSpaces(readText(data, 'title')),
            category,
            price,
            addedAt: normalizeSpaces(readText(data, 'addedAt')),
            bestMonths,
            bestMonth,
            inStock: data.has('inStock'),
            itemCode: textOrNull(data, 'itemCode'),
            image: textOrNull(data, 'image'),
            imageSmall: textOrNull(data, 'image'),
            imageAlt: normalizeSpaces(readText(data, 'imageAlt')),
            description: normalizeSpaces(readText(data, 'description')),
            climate: [],
        },
    };
}
 
export function formDataToReview(data: FormData): ReviewData {
    return {
        authorName: textOrNull(data, 'authorName'),
        email: normalizeSpaces(readText(data, 'email')),
        phone: textOrNull(data, 'phone'),
        tripStart: normalizeSpaces(readText(data, 'tripStart')),
        tripEnd: normalizeSpaces(readText(data, 'tripEnd')),
        persons: parseOptionalNumber(readText(data, 'persons')),
        rating: parseOptionalNumber(readText(data, 'rating')),
        tripType: textOrNull(data, 'tripType'),
        comment: normalizeSpaces(readText(data, 'comment')),
        consent: data.has('consent'),
    };
}
 
// встановлює властивості полів, а не атрибути
// відносний шлях до фото перетворюється на повну адресу, бо поле має type="url"
export function fillForm(form: HTMLFormElement, item: Destination, baseHref: string): void {
    requireField(form, 'id').value = item.id;
    requireField(form, 'title').value = item.title;
    requireField(form, 'category').value = item.category;
    requireField(form, 'price').value = String(item.price);
    requireField(form, 'addedAt').value = item.addedAt;
    requireField(form, 'image').value = item.image === '' ? '' : new URL(item.image, baseHref).href;
    requireField(form, 'imageAlt').value = item.imageAlt;
    requireField(form, 'description').value = item.description;
    requireElement('[name="inStock"]', HTMLInputElement, form).checked = item.inStock;
    requireField(form, 'itemCode').value = item.itemCode ?? '';
    for (const box of requireElements('input[name="bestMonths"]', HTMLInputElement, form)) {
        box.checked = item.bestMonths.some((month) => String(month) === box.value);
    }
}
 