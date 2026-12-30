import { requireElement } from './dom.js';
import { formatFavoritesCount } from './format.js';
import { toggleFavorite } from './favorites.js';

// Дії в картках: перелік, тип-об'єднання, функція-перевірка і вичерпний switch.
export const CARD_ACTIONS = ['favorite', 'plan', 'toggle-description', 'reset-filters'] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

// dataset.action має тип string | undefined, тому значення перевіряється перед використанням
export function isCardAction(value: string | undefined): value is CardAction {
    return CARD_ACTIONS.some((action) => action === value);
}

export interface CatalogHandlers {
    getFavorites: () => ReadonlySet<string>;
    onFavoritesChange: (favorites: ReadonlySet<string>) => void;
    onPlanToggle: (id: string, title: string) => void;
    onReset: () => void;
}

// картка кнопки; порожній стан каталогу картки не має, тому результат може бути null
function findCard(button: HTMLButtonElement): HTMLElement | null {
    const card = button.closest('.card');
    return card instanceof HTMLElement ? card : null;
}

function pressFavorite(
    button: HTMLButtonElement,
    card: HTMLElement,
    handlers: CatalogHandlers,
): void {
    const id = card.dataset.id;
    if (id === undefined) {
        return;
    }
    const next = toggleFavorite(handlers.getFavorites(), id);
    button.setAttribute('aria-pressed', String(next.has(id)));
    handlers.onFavoritesChange(next);
}

function toggleDescription(button: HTMLButtonElement, card: HTMLElement): void {
    const description = requireElement('.card__description', HTMLParagraphElement, card);
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    const text = expanded ? 'Показати опис' : 'Сховати опис';
    button.textContent = text;
    button.setAttribute('aria-label', `${text}: ${card.dataset.title ?? ''}`);
    description.hidden = expanded;
}

export function updateFavoritesCounter(counter: HTMLElement, favorites: ReadonlySet<string>): void {
    counter.textContent = formatFavoritesCount(favorites.size);
}

export function syncFavoriteButtons(list: HTMLElement, favorites: ReadonlySet<string>): void {
    for (const card of list.querySelectorAll<HTMLElement>('.card[data-id]')) {
        const id = card.dataset.id;
        const button = card.querySelector('[data-action="favorite"]');
        if (id !== undefined && button !== null) {
            button.setAttribute('aria-pressed', String(favorites.has(id)));
        }
    }
}

export function syncPlanButtons(list: HTMLElement, plan: readonly string[]): void {
    for (const card of list.querySelectorAll<HTMLElement>('.card[data-id]')) {
        const id = card.dataset.id;
        const button = card.querySelector('[data-action="plan"]');
        if (id !== undefined && button !== null) {
            button.setAttribute('aria-pressed', String(plan.includes(id)));
        }
    }
}

function runAction(action: CardAction, button: HTMLButtonElement, handlers: CatalogHandlers): void {
    switch (action) {
        case 'favorite': {
            const card = findCard(button);
            if (card !== null) {
                pressFavorite(button, card, handlers);
            }
            break;
        }
        case 'plan': {
            const card = findCard(button);
            const id = card?.dataset.id;
            if (card !== null && id !== undefined) {
                handlers.onPlanToggle(id, card.dataset.title ?? id);
            }
            break;
        }
        case 'toggle-description': {
            const card = findCard(button);
            if (card !== null) {
                toggleDescription(button, card);
            }
            break;
        }
        case 'reset-filters':
            handlers.onReset();
            break;
        default: {
            const unreachable: never = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}

// один обробник на весь список, дію беремо з data-action
// список передається параметром, а не береться з event.currentTarget: тип відомий точно
// вибране зберігається в наборі id, тому не губиться після фільтрації
export function handleCatalogClick(
    event: MouseEvent,
    list: HTMLElement,
    handlers: CatalogHandlers,
): void {
    if (!(event.target instanceof Element)) {
        return;
    }
    const button = event.target.closest('[data-action]');
    if (!(button instanceof HTMLButtonElement) || !list.contains(button)) {
        return;
    }
    const action = button.dataset.action;
    if (isCardAction(action)) {
        runAction(action, button, handlers);
    }
}

export function createCatalogClickHandler(
    list: HTMLElement,
    handlers: CatalogHandlers,
): (event: MouseEvent) => void {
    return (event) => {
        handleCatalogClick(event, list, handlers);
    };
}
