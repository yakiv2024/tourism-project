import { isFormField } from './form-fields.js';
import { checkAndShow, clearAllErrors, hasShownError, renderErrorSummary, validateForm, } from './form-validation.js';
const CHANGE_TYPES = new Set(['checkbox', 'radio', 'select-one']);
export function attachValidation(form, options) {
    const { rules, getContext, summary, onSuccess, onReset } = options;
    // без JavaScript атрибута novalidate немає, і працює вбудована перевірка
    form.noValidate = true;
    function recheckDependents(name) {
        for (const dependent of rules.dependencies.get(name) ?? []) {
            if (hasShownError(form, dependent)) {
                checkAndShow(form, dependent, rules, getContext());
            }
        }
    }
    form.addEventListener('input', (event) => {
        const field = event.target;
        if (!isFormField(field) || !field.name || CHANGE_TYPES.has(field.type)) {
            return;
        }
        if (hasShownError(form, field.name)) {
            checkAndShow(form, field.name, rules, getContext());
        }
        recheckDependents(field.name);
    });
    form.addEventListener('focusout', (event) => {
        const field = event.target;
        if (!isFormField(field) || !field.name || CHANGE_TYPES.has(field.type)
            || field.type === 'submit' || field.type === 'reset') {
            return;
        }
        checkAndShow(form, field.name, rules, getContext());
    });
    form.addEventListener('change', (event) => {
        const field = event.target;
        if (!isFormField(field) || !field.name || !CHANGE_TYPES.has(field.type)) {
            return;
        }
        checkAndShow(form, field.name, rules, getContext());
        recheckDependents(field.name);
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateForm(form, rules, getContext());
        renderErrorSummary(summary, errors);
        if (errors.length > 0) {
            summary.focus();
            return;
        }
        onSuccess(form);
    });
    form.addEventListener('reset', (event) => {
        clearAllErrors(form, summary);
        if (onReset) {
            event.preventDefault();
            onReset(form);
        }
    });
}
//# sourceMappingURL=form-timing.js.map