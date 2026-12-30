import { requireElement } from './dom.js';
import { formatFavoritesCount } from './format.js';
import { toggleFavorite } from './favorites.js';
export const CARD_ACTIONS = ['favorite', 'plan', 'toggle-description', 'reset-filters'];
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
function findCard(button) {
    const card = button.closest('.card');
    return card instanceof HTMLElement ? card : null;
}
function pressFavorite(button, card, handlers) {
    const id = card.dataset.id;
    if (id === undefined) {
        return;
    }
    const next = toggleFavorite(handlers.getFavorites(), id);
    button.setAttribute('aria-pressed', String(next.has(id)));
    handlers.onFavoritesChange(next);
}
function toggleDescription(button, card) {
    const description = requireElement('.card__description', HTMLParagraphElement, card);
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    const text = expanded ? 'Показати опис' : 'Сховати опис';
    button.textContent = text;
    button.setAttribute('aria-label', `${text}: ${card.dataset.title ?? ''}`);
    description.hidden = expanded;
}
export function updateFavoritesCounter(counter, favorites) {
    counter.textContent = formatFavoritesCount(favorites.size);
}
export function syncFavoriteButtons(list, favorites) {
    for (const card of list.querySelectorAll('.card[data-id]')) {
        const id = card.dataset.id;
        const button = card.querySelector('[data-action="favorite"]');
        if (id !== undefined && button !== null) {
            button.setAttribute('aria-pressed', String(favorites.has(id)));
        }
    }
}
export function syncPlanButtons(list, plan) {
    for (const card of list.querySelectorAll('.card[data-id]')) {
        const id = card.dataset.id;
        const button = card.querySelector('[data-action="plan"]');
        if (id !== undefined && button !== null) {
            button.setAttribute('aria-pressed', String(plan.includes(id)));
        }
    }
}
function runAction(action, button, handlers) {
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
            const unreachable = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}
export function handleCatalogClick(event, list, handlers) {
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
export function createCatalogClickHandler(list, handlers) {
    return (event) => handleCatalogClick(event, list, handlers);
}
//# sourceMappingURL=actions.js.map