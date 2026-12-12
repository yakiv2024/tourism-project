// Власні правила валідації: чисті функції (value, context) → текст помилки або ''.
// Поточна дата приходить у context.today, тому функції не викликають new Date().
import { normalize } from './collection.js';
import type { NewDestination } from './types/destination.js';
import type { GroupValidator, ValidationContext, Validator } from './types/validation.js';
 
export const validateTitleUnique: Validator = (value, context) => {
    const needle = normalize(value);
    if (needle === '') {
        return '';
    }
    const duplicate = context.items.some(
        (item) => item.id !== context.currentId && normalize(item.title) === needle,
    );
    return duplicate ? 'Напрямок з такою назвою вже є в каталозі' : '';
};
 
// Фабрика правила: параметр лишається в замиканні, а назовні йде звичайний Validator.
// Довжина після trim: minlength рахує пробіли й не перевіряє значення, встановлені скриптом.
export function minTrimmedLength(min: number): Validator {
    return (value) => {
        const length = value.trim().length;
        return length > 0 && length < min
            ? `Введіть щонайменше ${min} символів без урахування пробілів на краях`
            : '';
    };
}
 
export function requiredTrimmed(message: string): Validator {
    return (value) => (value.trim() === '' ? message : '');
}
 
export const validateNotInFuture: Validator = (value, context) => (
    value !== '' && value > context.today
        ? 'Дата додавання не може бути в майбутньому'
        : ''
);
 
export const validatePositive: Validator = (value) => (
    value !== '' && Number(value) <= 0 ? 'Денний бюджет має бути більшим за нуль' : ''
);
 
// Група прапорців: правило отримує масив позначених значень.
export function validateAtLeastOne(message: string): GroupValidator {
    return (values) => (values.length === 0 ? message : '');
}
 
// Залежність: відкритий для туристів напрямок обов'язково має код.
export const validateCodeForOpen: Validator = (value, context) => (
    context.values.inStock === true && value.trim() === ''
        ? 'Для напрямку, відкритого для туристів, вкажіть код'
        : ''
);
 
export const validateFutureDate: Validator = (value, context) => (
    value !== '' && value <= context.today
        ? 'Дата поїздки має бути в майбутньому'
        : ''
);
 
// Залежність: повернення після виїзду.
export const validateAfterStart: Validator = (value, context) => {
    const start = context.values.tripStart;
    return value !== '' && typeof start === 'string' && start !== '' && value <= start
        ? 'Дата повернення має бути пізніше за дату виїзду'
        : '';
};
 
// Правила за атрибутами name полів форми адміністратора.
// satisfies перевіряє, що кожен ключ є полем моделі: описка стає помилкою компіляції.
export const ADMIN_RULES = {
    title: [minTrimmedLength(3), validateTitleUnique],
    price: [validatePositive],
    addedAt: [validateNotInFuture],
    imageAlt: [minTrimmedLength(5)],
    description: [minTrimmedLength(10)],
    itemCode: [validateCodeForOpen],
} satisfies Partial<Record<keyof NewDestination, readonly Validator[]>>;
 
// Правила груп прапорців окремо: вони отримують масив значень, а не рядок.
export const ADMIN_GROUP_RULES = {
    bestMonths: [validateAtLeastOne('Оберіть щонайменше один місяць найкращого сезону')],
} satisfies Partial<Record<keyof NewDestination, readonly GroupValidator[]>>;
 
// Поле → поля, які треба перевірити повторно після його зміни.
export const ADMIN_DEPENDENCIES = { inStock: ['itemCode'] };
 
// Ключі форми відгуку не є полями моделі напрямку, тому satisfies з keyof тут не діє.
export const REVIEW_RULES = {
    authorName: [minTrimmedLength(2)],
    tripStart: [validateFutureDate],
    tripEnd: [validateAfterStart],
    comment: [requiredTrimmed('Напишіть коментар'), minTrimmedLength(10)],
};
 
// група перемикачів оцінки
export const REVIEW_GROUP_RULES = {
    rating: [validateAtLeastOne('Оберіть оцінку подорожі')],
};
 
export const REVIEW_DEPENDENCIES = { tripStart: ['tripEnd'] };
 
export type { ValidationContext, Validator };
 