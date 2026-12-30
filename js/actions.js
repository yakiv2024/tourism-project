import { requireElement } from './dom.js';
import { formatFavoritesCount } from './format.js';
// Дії в картках: перелік, тип-об'єднання, функція-перевірка і вичерпний switch.
export const CARD_ACTIONS = ['favorite', 'toggle-description', 'reset-filters'];
// dataset.action має тип string | undefined, тому значення перевіряється перед використанням
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
// картка кнопки; порожній стан каталогу картки не має, тому результат може бути null
function findCard(button) {
    const card = button.closest('.card');
    return card instanceof HTMLElement ? card : null;
}
function toggleFavorite(button, card, favorites) {
    const id = card.dataset.id;
    if (id === undefined) {
        return;
    }
    const pressed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!pressed));
    if (pressed) {
        favorites.delete(id);
    }
    else {
        favorites.add(id);
    }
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
function runAction(action, button, handlers) {
    switch (action) {
        case 'favorite': {
            const card = findCard(button);
            if (card !== null) {
                toggleFavorite(button, card, handlers.favorites);
                updateFavoritesCounter(handlers.counter, handlers.favorites);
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
// один обробник на весь список, дію беремо з data-action
// список передається параметром, а не береться з event.currentTarget: тип відомий точно
// вибране зберігається в наборі id, тому не губиться після фільтрації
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