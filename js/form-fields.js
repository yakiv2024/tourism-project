// приймає unknown, щоб перевіряти і ціль події, і результат namedItem, і елементи колекції
export function isFormField(value) {
    return value instanceof HTMLInputElement
        || value instanceof HTMLSelectElement
        || value instanceof HTMLTextAreaElement;
}
// form.elements містить ще кнопки й <fieldset>, тому колекція фільтрується перевіркою
export function getFields(form) {
    return Array.from(form.elements).filter(isFormField);
}
// поле за атрибутом name; відсутнє поле означає помилку розмітки
export function requireField(form, name) {
    const control = form.elements.namedItem(name);
    if (!isFormField(control)) {
        throw new Error(`Не знайдено поле ${name} потрібного типу`);
    }
    return control;
}
//# sourceMappingURL=form-fields.js.map