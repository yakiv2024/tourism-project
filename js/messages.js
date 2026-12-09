// повідомлення для властивостей validity; межі беруться з атрибутів поля
function missing(field) {
    if (field.dataset.messageMissing) {
        return field.dataset.messageMissing;
    }
    if (field.type === 'checkbox') {
        return 'Позначте це поле';
    }
    return field.tagName === 'SELECT' ? 'Оберіть значення зі списку' : 'Заповніть це поле';
}
const MESSAGES = {
    valueMissing: missing,
    badInput: () => 'Введіть число',
    typeMismatch: (field) => (field.type === 'email'
        ? 'Введіть адресу у форматі name@example.com'
        : 'Введіть повну адресу, що починається з https://'),
    patternMismatch: (field) => field.dataset.patternMessage ?? 'Введіть значення у вказаному форматі',
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів`,
    rangeUnderflow: (field) => (field.type === 'date'
        ? `Дата не може бути раніше ${field.min}`
        : `Значення має бути не менше ${field.min}`),
    rangeOverflow: (field) => (field.type === 'date'
        ? `Дата не може бути пізніше ${field.max}`
        : `Значення має бути не більше ${field.max}`),
    stepMismatch: (field) => `Введіть ціле число з кроком ${field.step}`,
};
export function getNativeMessage(field) {
    const failed = Object.keys(MESSAGES).find((key) => field.validity[key]);
    return failed === undefined ? '' : MESSAGES[failed](field);
}
//# sourceMappingURL=messages.js.map