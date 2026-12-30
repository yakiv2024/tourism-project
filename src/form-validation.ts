// перевірка полів, показ помилок і зведення
import type { GroupValidator, ValidationContext, Validator } from './types/validation.js';
import type { FormField } from './form-fields.js';
import { getFields, isFormField } from './form-fields.js';
import { readAllText } from './form-values.js';
import { getNativeMessage } from './messages.js';

// контекст без значень полів: їх додає сама перевірка
export type BaseContext = Omit<ValidationContext, 'values'>;

// Правила форми. Map повертає undefined для невідомого ключа,
// а індексування об'єкта довільним рядком не компілюється (TS7053).
export interface FormRules {
    fields: ReadonlyMap<string, readonly Validator[]>;
    groups: ReadonlyMap<string, readonly GroupValidator[]>;
    dependencies: ReadonlyMap<string, readonly string[]>;
}

export interface FormError {
    name: string;
    id: string;
    label: string;
    message: string;
}

export type FormValue = string | boolean | string[];

// об'єкти правил із validators.ts перетворюються на Map один раз під час запуску сторінки
export function createFormRules(
    fields: Readonly<Record<string, readonly Validator[]>>,
    groups: Readonly<Record<string, readonly GroupValidator[]>>,
    dependencies: Readonly<Record<string, readonly string[]>>,
): FormRules {
    return {
        fields: new Map(Object.entries(fields)),
        groups: new Map(Object.entries(groups)),
        dependencies: new Map(Object.entries(dependencies)),
    };
}

export function getRules(rules: FormRules, name: string): readonly Validator[] {
    return rules.fields.get(name) ?? [];
}

export function getGroupRules(rules: FormRules, name: string): readonly GroupValidator[] {
    return rules.groups.get(name) ?? [];
}

// namedItem повертає RadioNodeList для групи й Element для окремого поля
function controlsOf(form: HTMLFormElement, name: string): FormField[] {
    const control = form.elements.namedItem(name);
    if (control === null) {
        return [];
    }
    if (control instanceof RadioNodeList) {
        return Array.from(control).filter(isFormField);
    }
    return isFormField(control) ? [control] : [];
}

// група: перемикачі або кілька прапорців з одним name
function isGroup(controls: readonly FormField[]): boolean {
    const first = controls[0];
    return controls.length > 1 || (first instanceof HTMLInputElement && first.type === 'radio');
}

// значення всіх полів форми для правил залежності
export function readValues(form: HTMLFormElement): Record<string, FormValue> {
    const data = new FormData(form);
    const values: Record<string, FormValue> = {};
    for (const field of getFields(form)) {
        if (field.name === '' || field.type === 'submit' || field.type === 'reset') {
            continue;
        }
        if (isGroup(controlsOf(form, field.name))) {
            values[field.name] = readAllText(data, field.name);
        } else if (field instanceof HTMLInputElement && field.type === 'checkbox') {
            values[field.name] = field.checked;
        } else {
            values[field.name] = field.value;
        }
    }
    return values;
}

// значення поля як рядок для правил; непозначений прапорець дає порожній рядок
function fieldValue(field: FormField): string {
    if (field instanceof HTMLInputElement && field.type === 'checkbox') {
        return field.checked ? field.value : '';
    }
    return field.value;
}

// поле: спершу вбудований стан validity, потім власні правила до першої помилки
export function validateField(
    field: FormField,
    rules: FormRules,
    context: ValidationContext,
): string {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const value = fieldValue(field);
    for (const rule of getRules(rules, field.name)) {
        const message = rule(value, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}

// група: власні правила отримують масив позначених значень
function validateGroup(
    controls: readonly FormField[],
    data: FormData,
    rules: FormRules,
    context: ValidationContext,
): string {
    controls.forEach((control) => {
        control.setCustomValidity('');
    });
    const first = controls[0];
    if (first === undefined) {
        return '';
    }
    for (const rule of getGroupRules(rules, first.name)) {
        const message = rule(readAllText(data, first.name), context);
        if (message !== '') {
            first.setCustomValidity(message);
            return message;
        }
    }
    return '';
}

export function validateControl(
    form: HTMLFormElement,
    name: string,
    rules: FormRules,
    baseContext: BaseContext,
): string {
    const controls = controlsOf(form, name);
    const first = controls[0];
    if (first === undefined) {
        return '';
    }
    const context: ValidationContext = { ...baseContext, values: readValues(form) };
    return isGroup(controls)
        ? validateGroup(controls, new FormData(form), rules, context)
        : validateField(first, rules, context);
}

function errorElement(name: string): HTMLElement | null {
    return document.getElementById(`${name}-error`);
}

export function showFieldError(form: HTMLFormElement, name: string, message: string): void {
    const element = errorElement(name);
    if (element === null) {
        return;
    }
    element.textContent = message;
    controlsOf(form, name).forEach((control) => {
        control.setAttribute('aria-invalid', 'true');
    });
}

export function clearFieldError(form: HTMLFormElement, name: string): void {
    const element = errorElement(name);
    if (element === null) {
        return;
    }
    element.textContent = '';
    controlsOf(form, name).forEach((control) => {
        control.removeAttribute('aria-invalid');
    });
}

export function hasShownError(form: HTMLFormElement, name: string): boolean {
    return controlsOf(form, name)[0]?.getAttribute('aria-invalid') === 'true';
}

// перевірити поле й одразу показати або зняти помилку
export function checkAndShow(
    form: HTMLFormElement,
    name: string,
    rules: FormRules,
    context: BaseContext,
): string {
    const message = validateControl(form, name, rules, context);
    if (message === '') {
        clearFieldError(form, name);
    } else {
        showFieldError(form, name, message);
    }
    return message;
}

// унікальні name полів, для яких у розмітці є елемент помилки
export function validatableNames(form: HTMLFormElement): string[] {
    const names = getFields(form)
        .map((field) => field.name)
        .filter((name) => name !== '');
    return [...new Set(names)].filter((name) => errorElement(name) !== null);
}

// назва поля для зведення: текст label або legend групи
function labelOf(form: HTMLFormElement, control: FormField): string {
    if (isGroup(controlsOf(form, control.name))) {
        const legend = control.closest('fieldset')?.querySelector('legend');
        return legend?.textContent.trim() ?? control.name;
    }
    const label = form.querySelector(`label[for="${control.id}"]`) ?? control.closest('label');
    return label?.textContent.trim().replace(/\s+/g, ' ') ?? control.name;
}

// повна перевірка: повертає масив { name, id, label, message }
export function validateForm(
    form: HTMLFormElement,
    rules: FormRules,
    context: BaseContext,
): FormError[] {
    return validatableNames(form).flatMap((name) => {
        const control = controlsOf(form, name)[0];
        if (control === undefined) {
            return [];
        }
        const message = checkAndShow(form, name, rules, context);
        return message === ''
            ? []
            : [{ name, id: control.id, label: labelOf(form, control), message }];
    });
}

export function renderErrorSummary(summary: HTMLElement, errors: readonly FormError[]): void {
    if (errors.length === 0) {
        summary.hidden = true;
        summary.replaceChildren();
        return;
    }
    const title = document.createElement('h2');
    title.className = 'error-summary__title';
    title.textContent = `У формі є помилки: ${errors.length}`;
    const list = document.createElement('ul');
    list.className = 'error-summary__list';
    for (const error of errors) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${error.id}`;
        link.textContent = `${error.label}: ${error.message}`;
        item.append(link);
        list.append(item);
    }
    summary.replaceChildren(title, list);
    summary.hidden = false;
}

export function clearAllErrors(form: HTMLFormElement, summary: HTMLElement): void {
    validatableNames(form).forEach((name) => {
        controlsOf(form, name).forEach((control) => {
            control.setCustomValidity('');
        });
        clearFieldError(form, name);
    });
    renderErrorSummary(summary, []);
}
