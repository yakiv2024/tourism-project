import type { Destination } from './types/destination.js';
import { requireElement } from './dom.js';
import { createService } from './create-service.js';
import {
    readDataSource,
    REQUEST_TIMEOUT_MS,
    RETRY_ATTEMPTS,
    RETRY_BASE_DELAY_MS,
} from './config.js';
import { readMockOptions } from './mock-service.js';
import { describeError } from './load-state.js';
import { retry } from './retry.js';
import { formatAvailability, formatCategory, formatResultsCount } from './format.js';

const rows = requireElement('#admin-rows', HTMLTableSectionElement);
const tableWrapper = requireElement('.table-wrapper', HTMLDivElement);
const status = requireElement('#admin-status', HTMLParagraphElement);
const retryButton = requireElement('#admin-retry', HTMLButtonElement);

const service = createService(
    readDataSource(new URL(window.location.href)),
    readMockOptions(window.location.search),
);

function createLink(href: string, text: string, title: string): HTMLAnchorElement {
    const link = document.createElement('a');
    link.href = href;
    link.className = 'button button--secondary';
    link.textContent = text;
    const hidden = document.createElement('span');
    hidden.className = 'visually-hidden';
    hidden.textContent = ` ${title}`;
    link.append(hidden);
    return link;
}

function createRow(item: Destination): HTMLTableRowElement {
    const row = document.createElement('tr');
    const title = document.createElement('th');
    title.scope = 'row';
    title.textContent = item.title;
    const category = document.createElement('td');
    category.textContent = formatCategory(item.category);
    const price = document.createElement('td');
    price.className = 'data-table__number';
    price.textContent = String(item.price);
    const availability = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = item.inStock ? 'status status--available' : 'status';
    badge.textContent = formatAvailability(item.inStock);
    availability.append(badge);
    const actions = document.createElement('td');
    const wrapper = document.createElement('p');
    wrapper.className = 'data-table__actions';
    const id = encodeURIComponent(item.id);
    wrapper.append(
        createLink(`admin-edit.html?id=${id}`, 'Редагувати', item.title),
        createLink(`details.html?id=${id}`, 'Переглянути', item.title),
    );
    actions.append(wrapper);
    row.append(title, category, price, availability, actions);
    return row;
}

async function load(): Promise<void> {
    tableWrapper.setAttribute('aria-busy', 'true');
    retryButton.hidden = true;
    status.textContent = 'Завантаження…';
    try {
        const items = await retry(
            () => service.getDestinations(AbortSignal.timeout(REQUEST_TIMEOUT_MS)),
            { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS },
        );
        rows.replaceChildren(...items.map(createRow));
        status.textContent = formatResultsCount(items.length);
    } catch (error) {
        const info = describeError(error);
        rows.replaceChildren();
        status.textContent = info.message;
        retryButton.hidden = !info.canRetry;
        console.error(error);
    } finally {
        tableWrapper.removeAttribute('aria-busy');
    }
}

retryButton.addEventListener('click', () => {
    void load();
});

void load();
