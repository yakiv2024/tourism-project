export function isFormField(value) {
    return value instanceof HTMLInputElement
        || value instanceof HTMLSelectElement
        || value instanceof HTMLTextAreaElement;
}
export function getFields(form) {
    return Array.from(form.elements).filter(isFormField);
}
export function requireField(form, name) {
    const control = form.elements.namedItem(name);
    if (!isFormField(control)) {
        throw new Error(`Не знайдено поле ${name} потрібного типу`);
    }
    return control;
}
//# sourceMappingURL=form-fields.js.map