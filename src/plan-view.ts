import { describePlanMove, describePlanRemoval } from './plan.js';
import type { PlanMove } from './plan.js';

export interface PlanView {
    list: HTMLOListElement;
    empty: HTMLElement;
    status: HTMLElement;
}

function createPlanButton(
    action: string,
    label: string,
    text: string,
    disabled: boolean,
): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button button--secondary plan__button';
    button.dataset.action = action;
    button.setAttribute('aria-label', label);
    button.textContent = text;
    button.disabled = disabled;
    return button;
}

function createPlanItem(id: string, title: string, index: number, total: number): HTMLLIElement {
    const item = document.createElement('li');
    item.className = 'plan__item';
    item.dataset.id = id;

    const name = document.createElement('span');
    name.className = 'plan__name';
    name.textContent = title;

    const actions = document.createElement('span');
    actions.className = 'plan__actions';
    actions.append(
        createPlanButton('plan-up', `Підняти «${title}» вище`, '↑ Вище', index === 0),
        createPlanButton('plan-down', `Опустити «${title}» нижче`, '↓ Нижче', index === total - 1),
        createPlanButton('plan-remove', `Прибрати «${title}» з плану`, 'Прибрати', false),
    );

    item.append(name, actions);
    return item;
}

export function renderPlan(
    view: PlanView,
    plan: readonly string[],
    titles: ReadonlyMap<string, string>,
): void {
    const items = plan.map((id, index) =>
        createPlanItem(id, titles.get(id) ?? id, index, plan.length),
    );
    view.list.replaceChildren(...items);
    view.list.hidden = plan.length === 0;
    view.empty.hidden = plan.length !== 0;
}

export function findPlanButton(
    list: HTMLElement,
    id: string,
    action: string,
): HTMLButtonElement | null {
    for (const item of list.querySelectorAll<HTMLElement>('.plan__item')) {
        if (item.dataset.id === id) {
            const button = item.querySelector(`[data-action="${action}"]`);
            return button instanceof HTMLButtonElement ? button : null;
        }
    }
    return null;
}

export function focusAfterMove(list: HTMLElement, id: string, move: PlanMove): void {
    const same = findPlanButton(list, id, `plan-${move}`);
    const opposite = findPlanButton(list, id, move === 'up' ? 'plan-down' : 'plan-up');
    const target = same !== null && !same.disabled ? same : opposite;
    target?.focus();
}

export function announceMove(
    view: PlanView,
    title: string,
    plan: readonly string[],
    id: string,
): void {
    view.status.textContent = describePlanMove(title, plan.indexOf(id) + 1, plan.length);
}

export function announceRemoval(view: PlanView, title: string): void {
    view.status.textContent = describePlanRemoval(title);
}
