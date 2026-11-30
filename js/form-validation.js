// перевірка полів, показ помилок і зведення
import { getNativeMessage } from './messages.js';
 
function controlsOf(form, name) {
    const control = form.elements.namedItem(name);
    if (control === null) {
        return [];
    }
    return control instanceof RadioNodeList ? [...control] : [control];
}
 
// група: перемикачі або кілька прапорців з одним name
function isGroup(controls) {
    return controls.length > 1 || controls[0]?.type === 'radio';
}
 
// значення всіх полів форми для правил залежності
export function readValues(form) {
    const data = new FormData(form);
    const values = {};
    for (const element of form.elements) {
        if (!element.name || element.type === 'submit' || element.type === 'reset') {
            continue;
        }
        const controls = controlsOf(form, element.name);
        if (isGroup(controls)) {
            values[element.name] = data.getAll(element.name);
        } else if (element.type === 'checkbox') {
            values[element.name] = element.checked;
        } else {
            values[element.name] = element.value;
        }
    }
    return values;
}
 
// поле: спершу вбудований стан validity, потім власні правила до першої помилки
export function validateField(field, rules, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const value = field.type === 'checkbox' ? field.checked : field.value;
    for (const rule of rules[field.name] ?? []) {
        const message = rule(value, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
 
// група: власні правила отримують масив позначених значень
function validateGroup(controls, values, rules, context) {
    controls.forEach((control) => control.setCustomValidity(''));
    const name = controls[0].name;
    for (const rule of rules[name] ?? []) {
        const message = rule(values[name], context);
        if (message !== '') {
            controls[0].setCustomValidity(message);
            return message;
        }
    }
    return '';
}
 
export function validateControl(form, name, rules, baseContext) {
    const controls = controlsOf(form, name);
    const values = readValues(form);
    const context = { ...baseContext, values };
    return isGroup(controls)
        ? validateGroup(controls, values, rules, context)
        : validateField(controls[0], rules, context);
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
 
// перевірити поле й одразу показати або зняти помилку
export function checkAndShow(form, name, rules, context) {
    const message = validateControl(form, name, rules, context);
    if (message === '') {
        clearFieldError(form, name);
    } else {
        showFieldError(form, name, message);
    }
    return message;
}
 
// унікальні name полів, для яких у розмітці є елемент помилки
export function validatableNames(form) {
    const names = [...form.elements].map((element) => element.name).filter(Boolean);
    return [...new Set(names)].filter((name) => errorElement(name) !== null);
}
 
// назва поля для зведення: текст label або legend групи
function labelOf(form, control) {
    const group = control.closest('fieldset');
    if (control.type === 'radio' || (control.type === 'checkbox' && controlsOf(form, control.name).length > 1)) {
        return group.querySelector('legend').textContent.trim();
    }
    const label = form.querySelector(`label[for="${control.id}"]`) ?? control.closest('label');
    return label.textContent.trim().replace(/\s+/g, ' ');
}
 
// повна перевірка: повертає масив { name, id, label, message }
export function validateForm(form, rules, context) {
    return validatableNames(form)
        .map((name) => {
            const control = controlsOf(form, name)[0];
            return {
                name,
                id: control.id,
                label: labelOf(form, control),
                message: checkAndShow(form, name, rules, context),
            };
        })
        .filter((error) => error.message !== '');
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
 