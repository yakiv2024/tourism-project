import { afterEach, describe, expect, it } from 'vitest';
import {
    announceMove,
    announceRemoval,
    findPlanButton,
    focusAfterMove,
    renderPlan,
} from '../src/plan-view.js';
import type { PlanView } from '../src/plan-view.js';

function createView(): PlanView {
    return {
        list: document.createElement('ol'),
        empty: document.createElement('p'),
        status: document.createElement('p'),
    };
}

const titles = new Map([
    ['a', 'Рим'],
    ['b', 'Кіото'],
]);

afterEach(() => {
    document.body.innerHTML = '';
});

describe('renderPlan', () => {
    it('показує напрямки в порядку плану, а для невідомої назви – ідентифікатор', () => {
        const view = createView();
        renderPlan(view, ['b', 'a', 'c'], titles);
        const names = Array.from(view.list.querySelectorAll('.plan__name')).map(
            (name) => name.textContent,
        );
        expect(names).toEqual(['Кіото', 'Рим', 'c']);
    });

    it('вимикає «Вище» для першого й «Нижче» для останнього елемента', () => {
        const view = createView();
        renderPlan(view, ['a', 'b', 'c'], titles);
        expect(findPlanButton(view.list, 'a', 'plan-up')?.disabled).toBe(true);
        expect(findPlanButton(view.list, 'a', 'plan-down')?.disabled).toBe(false);
        expect(findPlanButton(view.list, 'b', 'plan-up')?.disabled).toBe(false);
        expect(findPlanButton(view.list, 'c', 'plan-down')?.disabled).toBe(true);
    });

    it('для одного елемента вимкнені обидві кнопки переміщення', () => {
        const view = createView();
        renderPlan(view, ['a'], titles);
        expect(findPlanButton(view.list, 'a', 'plan-up')?.disabled).toBe(true);
        expect(findPlanButton(view.list, 'a', 'plan-down')?.disabled).toBe(true);
    });

    it('з непорожнім планом ховає підказку, а з порожнім – список', () => {
        const view = createView();
        renderPlan(view, ['a'], titles);
        expect(view.list.hidden).toBe(false);
        expect(view.empty.hidden).toBe(true);
        renderPlan(view, [], titles);
        expect(view.list.hidden).toBe(true);
        expect(view.empty.hidden).toBe(false);
        expect(view.list.children).toHaveLength(0);
    });

    it('підписує кнопки назвою напрямку', () => {
        const view = createView();
        renderPlan(view, ['a'], titles);
        expect(findPlanButton(view.list, 'a', 'plan-remove')?.getAttribute('aria-label')).toBe(
            'Прибрати «Рим» з плану',
        );
    });
});

describe('findPlanButton', () => {
    it('повертає null для відсутнього напрямку або дії', () => {
        const view = createView();
        renderPlan(view, ['a'], titles);
        expect(findPlanButton(view.list, 'x', 'plan-up')).toBeNull();
        expect(findPlanButton(view.list, 'a', 'plan-sideways')).toBeNull();
    });
});

describe('фокус і оголошення', () => {
    it('після переміщення на край фокус переходить на протилежну кнопку', () => {
        const view = createView();
        document.body.append(view.list);
        renderPlan(view, ['a', 'b'], titles);
        focusAfterMove(view.list, 'a', 'up');
        expect(document.activeElement).toBe(findPlanButton(view.list, 'a', 'plan-down'));
    });

    it('якщо кнопка лишилась доступною, фокус залишається на ній', () => {
        const view = createView();
        document.body.append(view.list);
        renderPlan(view, ['a', 'b', 'c'], titles);
        focusAfterMove(view.list, 'b', 'down');
        expect(document.activeElement).toBe(findPlanButton(view.list, 'b', 'plan-down'));
    });

    it('announceMove і announceRemoval пишуть у область статусу', () => {
        const view = createView();
        announceMove(view, 'Рим', ['b', 'a'], 'a');
        expect(view.status.textContent).toBe('«Рим»: позиція 2 з 2');
        announceRemoval(view, 'Рим');
        expect(view.status.textContent).toBe('«Рим» прибрано з плану поїздок');
    });
});
