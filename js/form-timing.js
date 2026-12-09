// момент перевірки: «пізно повідомити, швидко зняти»
// усі обробники на формі, поле визначається через event.target
import { checkAndShow, clearAllErrors, hasShownError, renderErrorSummary, validateForm, } from './form-validation.js';
const CHANGE_TYPES = new Set(['checkbox', 'radio', 'select-one']);
export function attachValidation(form, options) {
    const { rules, dependencies = {}, getContext, summary, onSuccess, onReset } = options;
    // без JavaScript атрибута novalidate немає, і працює вбудована перевірка
    form.noValidate = true;
    function recheckDependents(name) {
        for (const dependent of dependencies[name] ?? []) {
            if (hasShownError(form, dependent)) {
                checkAndShow(form, dependent, rules, getContext());
            }
        }
    }
    form.addEventListener('input', (event) => {
        const { name, type } = event.target;
        if (!name || CHANGE_TYPES.has(type)) {
            return;
        }
        if (hasShownError(form, name)) {
            checkAndShow(form, name, rules, getContext());
        }
        recheckDependents(name);
    });
    form.addEventListener('focusout', (event) => {
        const { name, type } = event.target;
        if (!name || CHANGE_TYPES.has(type) || type === 'submit' || type === 'reset') {
            return;
        }
        checkAndShow(form, name, rules, getContext());
    });
    form.addEventListener('change', (event) => {
        const { name, type } = event.target;
        if (!name || !CHANGE_TYPES.has(type)) {
            return;
        }
        checkAndShow(form, name, rules, getContext());
        recheckDependents(name);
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