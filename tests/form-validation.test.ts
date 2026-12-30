import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
    clearAllErrors,
    createFormRules,
    hasShownError,
    readValues,
    renderErrorSummary,
    validateForm,
} from '../src/form-validation.js';
import type { BaseContext } from '../src/form-validation.js';
import { minTrimmedLength, validateAtLeastOne, validatePositive } from '../src/validators.js';

const context: BaseContext = { items: [], currentId: null, today: '2026-06-15' };

const rules = createFormRules(
    { title: [minTrimmedLength(3)], price: [validatePositive] },
    { bestMonths: [validateAtLeastOne('Оберіть щонайменше один місяць')] },
    {},
);

function createForm(): HTMLFormElement {
    document.body.innerHTML = `
        <form id="form" novalidate>
            <label for="title">Назва напрямку</label>
            <input id="title" name="title" required>
            <p id="title-error"></p>
            <label for="price">Бюджет</label>
            <input id="price" name="price" type="number">
            <p id="price-error"></p>
            <fieldset>
                <legend>Найкращі місяці</legend>
                <input type="checkbox" name="bestMonths" value="4">
                <input type="checkbox" name="bestMonths" value="5">
                <p id="bestMonths-error"></p>
            </fieldset>
        </form>
    `;
    const form = document.querySelector('#form');
    if (!(form instanceof HTMLFormElement)) {
        throw new Error('Форму не створено');
    }
    return form;
}

function setValue(form: HTMLFormElement, name: string, value: string): void {
    const field = form.elements.namedItem(name);
    if (field instanceof HTMLInputElement) {
        field.value = value;
    }
}

let form: HTMLFormElement;

beforeEach(() => {
    form = createForm();
});

afterEach(() => {
    document.body.innerHTML = '';
});

describe('readValues', () => {
    it('читає текстові поля й групу прапорців', () => {
        setValue(form, 'title', 'Рим');
        const first = form.querySelector('input[value="4"]');
        if (first instanceof HTMLInputElement) {
            first.checked = true;
        }
        expect(readValues(form)).toEqual({ title: 'Рим', price: '', bestMonths: ['4'] });
    });
});

describe('validateForm', () => {
    it('порожня форма дає помилки обов’язкового поля й порожньої групи', () => {
        const errors = validateForm(form, rules, context);
        expect(errors.map((error) => error.name)).toEqual(['title', 'bestMonths']);
        expect(errors[0]?.label).toBe('Назва напрямку');
        expect(errors[0]?.message).toBe('Заповніть це поле');
        expect(errors[1]?.label).toBe('Найкращі місяці');
        expect(errors[1]?.message).toBe('Оберіть щонайменше один місяць');
    });

    it('показує текст помилки й ставить aria-invalid біля поля', () => {
        validateForm(form, rules, context);
        expect(document.querySelector('#title-error')?.textContent).toBe('Заповніть це поле');
        expect(hasShownError(form, 'title')).toBe(true);
        expect(hasShownError(form, 'price')).toBe(false);
    });

    it('застосовує власне правило, коли вбудованих помилок немає', () => {
        setValue(form, 'title', 'ab');
        const errors = validateForm(form, rules, context);
        expect(errors[0]?.message).toContain('щонайменше 3 символів');
    });

    it('перевіряє поле з числом за власним правилом', () => {
        setValue(form, 'title', 'Рим');
        setValue(form, 'price', '-5');
        const names = validateForm(form, rules, context).map((error) => error.name);
        expect(names).toContain('price');
    });

    it('коректна форма не має помилок і знімає показані раніше', () => {
        validateForm(form, rules, context);
        setValue(form, 'title', 'Рим');
        const month = form.querySelector('input[value="4"]');
        if (month instanceof HTMLInputElement) {
            month.checked = true;
        }
        expect(validateForm(form, rules, context)).toEqual([]);
        expect(hasShownError(form, 'title')).toBe(false);
        expect(document.querySelector('#title-error')?.textContent).toBe('');
    });
});

describe('зведення помилок', () => {
    it('показує заголовок із кількістю й посилання на поля', () => {
        const summary = document.createElement('div');
        renderErrorSummary(summary, [
            { name: 'title', id: 'title', label: 'Назва', message: 'Заповніть це поле' },
        ]);
        expect(summary.hidden).toBe(false);
        expect(summary.querySelector('h2')?.textContent).toBe('У формі є помилки: 1');
        expect(summary.querySelector('a')?.getAttribute('href')).toBe('#title');
        expect(summary.querySelector('a')?.textContent).toBe('Назва: Заповніть це поле');
    });

    it('для порожнього списку ховає зведення', () => {
        const summary = document.createElement('div');
        renderErrorSummary(summary, [{ name: 'title', id: 'title', label: 'Назва', message: 'x' }]);
        renderErrorSummary(summary, []);
        expect(summary.hidden).toBe(true);
        expect(summary.children).toHaveLength(0);
    });

    it('clearAllErrors прибирає помилки біля полів і зведення', () => {
        const summary = document.createElement('div');
        renderErrorSummary(summary, validateForm(form, rules, context));
        clearAllErrors(form, summary);
        expect(hasShownError(form, 'title')).toBe(false);
        expect(document.querySelector('#bestMonths-error')?.textContent).toBe('');
        expect(summary.hidden).toBe(true);
    });
});
