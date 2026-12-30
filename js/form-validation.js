import { getFields, isFormField } from './form-fields.js';
import { readAllText } from './form-values.js';
import { getNativeMessage } from './messages.js';
export function createFormRules(fields, groups, dependencies) {
    return {
        fields: new Map(Object.entries(fields)),
        groups: new Map(Object.entries(groups)),
        dependencies: new Map(Object.entries(dependencies)),
    };
}
export function getRules(rules, name) {
    return rules.fields.get(name) ?? [];
}
export function getGroupRules(rules, name) {
    return rules.groups.get(name) ?? [];
}
function controlsOf(form, name) {
    const control = form.elements.namedItem(name);
    if (control === null) {
        return [];
    }
    if (control instanceof RadioNodeList) {
        return Array.from(control).filter(isFormField);
    }
    return isFormField(control) ? [control] : [];
}
function isGroup(controls) {
    const first = controls[0];
    return controls.length > 1 || (first instanceof HTMLInputElement && first.type === 'radio');
}
export function readValues(form) {
    const data = new FormData(form);
    const values = {};
    for (const field of getFields(form)) {
        if (field.name === '' || field.type === 'submit' || field.type === 'reset') {
            continue;
        }
        if (isGroup(controlsOf(form, field.name))) {
            values[field.name] = readAllText(data, field.name);
        }
        else if (field instanceof HTMLInputElement && field.type === 'checkbox') {
            values[field.name] = field.checked;
        }
        else {
            values[field.name] = field.value;
        }
    }
    return values;
}
function fieldValue(field) {
    if (field instanceof HTMLInputElement && field.type === 'checkbox') {
        return field.checked ? field.value : '';
    }
    return field.value;
}
export function validateField(field, rules, context) {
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
function validateGroup(controls, data, rules, context) {
    controls.forEach((control) => control.setCustomValidity(''));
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
export function validateControl(form, name, rules, baseContext) {
    const controls = controlsOf(form, name);
    const first = controls[0];
    if (first === undefined) {
        return '';
    }
    const context = { ...baseContext, values: readValues(form) };
    return isGroup(controls)
        ? validateGroup(controls, new FormData(form), rules, context)
        : validateField(first, rules, context);
}
function errorElement(name) {
    return document.getElementById(`${name}-error`);
}
export function showFieldError(form, name, message) {
    const element = errorElement(name);
    if (element === null) {
        return;
    }
    element.textContent = message;
    controlsOf(form, name).forEach((control) => control.setAttribute('aria-invalid', 'true'));
}
export function clearFieldError(form, name) {
    const element = errorElement(name);
    if (element === null) {
        return;
    }
    element.textContent = '';
    controlsOf(form, name).forEach((control) => control.removeAttribute('aria-invalid'));
}
export function hasShownError(form, name) {
    return controlsOf(form, name)[0]?.getAttribute('aria-invalid') === 'true';
}
export function checkAndShow(form, name, rules, context) {
    const message = validateControl(form, name, rules, context);
    if (message === '') {
        clearFieldError(form, name);
    }
    else {
        showFieldError(form, name, message);
    }
    return message;
}
export function validatableNames(form) {
    const names = getFields(form).map((field) => field.name).filter((name) => name !== '');
    return [...new Set(names)].filter((name) => errorElement(name) !== null);
}
function labelOf(form, control) {
    if (isGroup(controlsOf(form, control.name))) {
        const legend = control.closest('fieldset')?.querySelector('legend');
        return legend?.textContent?.trim() ?? control.name;
    }
    const label = form.querySelector(`label[for="${control.id}"]`) ?? control.closest('label');
    return label?.textContent?.trim().replace(/\s+/g, ' ') ?? control.name;
}
export function validateForm(form, rules, context) {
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
export function renderErrorSummary(summary, errors) {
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
export function clearAllErrors(form, summary) {
    validatableNames(form).forEach((name) => {
        controlsOf(form, name).forEach((control) => control.setCustomValidity(''));
        clearFieldError(form, name);
    });
    renderErrorSummary(summary, []);
}
//# sourceMappingURL=form-validation.js.map