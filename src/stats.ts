import type { Region } from './types/destination.js';
import { REGIONS } from './types/destination.js';
import type { CatalogStats } from './collection.js';
import { formatCategory, formatPrice } from './format.js';

const averageFormat = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
});

const DASH = '–';

function priceOrDash(value: number | null): string {
    return value === null ? DASH : formatPrice(value);
}

function createStat(term: string, value: string): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'stats__item';
    const dt = document.createElement('dt');
    dt.className = 'stats__term';
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.className = 'stats__value';
    dd.textContent = value;
    row.append(dt, dd);
    return row;
}

// заповнює <dl> статистикою відібраних напрямків
// регіони беруться з масиву REGIONS, тому ключ завжди має тип Region
export function renderStats(
    list: HTMLElement,
    stats: CatalogStats,
    byCategory: Readonly<Record<Region, number>>,
): void {
    list.replaceChildren(
        createStat('Напрямків', String(stats.count)),
        createStat(
            'Середній бюджет',
            stats.average === null ? DASH : averageFormat.format(stats.average),
        ),
        createStat('Найменший бюджет', priceOrDash(stats.min)),
        createStat('Найбільший бюджет', priceOrDash(stats.max)),
        createStat('Відкрито для туристів', String(stats.inStock)),
        ...REGIONS.map((region) => createStat(formatCategory(region), String(byCategory[region]))),
    );
}
