// момент перевірки: «пізно повідомити, швидко зняти»
// усі обробники на формі, поле визначається через event.target
import type { BaseContext, FormRules } from './form-validation.js';
import { isFormField } from './form-fields.js';
import {
    checkAndShow,
    clearAllErrors,
    hasShownError,
    renderErrorSummary,
    validateForm,
} from './form-validation.js';

const CHANGE_TYPES: ReadonlySet<string> = new Set(['checkbox', 'radio', 'select-one']);

export interface ValidationOptions {
    rules: FormRules;
    getContext: () => BaseContext;
    summary: HTMLElement;
    onSuccess: (form: HTMLFormElement) => void;
    onReset?: (form: HTMLFormElement) => void;
}

export function attachValidation(form: HTMLFormElement, options: ValidationOptions): void {
    const { rules, getContext, summary, onSuccess, onReset } = options;

    // без JavaScript атрибута novalidate немає, і працює вбудована перевірка
    form.noValidate = true;

    function recheckDependents(name: string): void {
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
        if (
            !isFormField(field) ||
            !field.name ||
            CHANGE_TYPES.has(field.type) ||
            field.type === 'submit' ||
            field.type === 'reset'
        ) {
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
