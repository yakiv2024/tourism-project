// Поля форми як тип-об'єднання: спільні властивості (name, value, validity,
// setCustomValidity) доступні одразу, решту можна використовувати лише після звуження.
export type FormField =
    | HTMLInputElement
    | HTMLSelectElement
    | HTMLTextAreaElement;
 
// приймає unknown, щоб перевіряти і ціль події, і результат namedItem, і елементи колекції
export function isFormField(value: unknown): value is FormField {
    return value instanceof HTMLInputElement
        || value instanceof HTMLSelectElement
        || value instanceof HTMLTextAreaElement;
}
 
// form.elements містить ще кнопки й <fieldset>, тому колекція фільтрується перевіркою
export function getFields(form: HTMLFormElement): FormField[] {
    return Array.from(form.elements).filter(isFormField);
}
 
// поле за атрибутом name; відсутнє поле означає помилку розмітки
export function requireField(form: HTMLFormElement, name: string): FormField {
    const control = form.elements.namedItem(name);
    if (!isFormField(control)) {
        throw new Error(`Не знайдено поле ${name} потрібного типу`);
    }
    return control;
}
 