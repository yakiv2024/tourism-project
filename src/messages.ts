// повідомлення для властивостей validity; межі беруться з атрибутів поля
import type { FormField } from './form-fields.js';

// порядок важливий: показується повідомлення про першу невиконану умову
const VALIDITY_KEYS = [
    'valueMissing',
    'badInput',
    'typeMismatch',
    'patternMismatch',
    'tooShort',
    'tooLong',
    'rangeUnderflow',
    'rangeOverflow',
    'stepMismatch',
] as const;

type ValidityKey = (typeof VALIDITY_KEYS)[number];

type MessageBuilder = (field: FormField) => string;

function missing(field: FormField): string {
    if (field.dataset.messageMissing) {
        return field.dataset.messageMissing;
    }
    if (field.type === 'checkbox') {
        return 'Позначте це поле';
    }
    return field instanceof HTMLSelectElement ? 'Оберіть значення зі списку' : 'Заповніть це поле';
}

// minLength і maxLength є в полі введення й текстовій області, але не в списку
function tooShort(field: FormField): string {
    return field instanceof HTMLSelectElement
        ? 'Значення занадто коротке'
        : `Введіть щонайменше ${field.minLength} символів`;
}

function tooLong(field: FormField): string {
    return field instanceof HTMLSelectElement
        ? 'Значення занадто довге'
        : `Введіть не більше ${field.maxLength} символів`;
}

// min, max і step є лише в полі введення
function rangeUnderflow(field: FormField): string {
    if (!(field instanceof HTMLInputElement)) {
        return 'Значення занадто мале';
    }
    return field.type === 'date'
        ? `Дата не може бути раніше ${field.min}`
        : `Значення має бути не менше ${field.min}`;
}

function rangeOverflow(field: FormField): string {
    if (!(field instanceof HTMLInputElement)) {
        return 'Значення занадто велике';
    }
    return field.type === 'date'
        ? `Дата не може бути пізніше ${field.max}`
        : `Значення має бути не більше ${field.max}`;
}

function stepMismatch(field: FormField): string {
    return field instanceof HTMLInputElement
        ? `Введіть ціле число з кроком ${field.step}`
        : 'Значення не відповідає кроку';
}

// Record вимагає повідомлення для кожного ключа validity зі списку
const MESSAGES: Record<ValidityKey, MessageBuilder> = {
    valueMissing: missing,
    badInput: () => 'Введіть число',
    typeMismatch: (field) =>
        field.type === 'email'
            ? 'Введіть адресу у форматі name@example.com'
            : 'Введіть повну адресу, що починається з https://',
    patternMismatch: (field) =>
        field.dataset.patternMessage ?? 'Введіть значення у вказаному форматі',
    tooShort,
    tooLong,
    rangeUnderflow,
    rangeOverflow,
    stepMismatch,
};

export function getNativeMessage(field: FormField): string {
    const failed = VALIDITY_KEYS.find((key) => field.validity[key]);
    return failed === undefined ? '' : MESSAGES[failed](field);
}
