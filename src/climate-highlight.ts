import type { Destination, Month } from './types/destination.js';
import { MONTHS } from './types/destination.js';
import { formatMonth } from './format.js';
import { requireElement } from './dom.js';
 
export const CLIMATE_FILTERS = ['best', 'winter', 'spring', 'summer', 'autumn', 'none'] as const;
 
export type ClimateFilter = (typeof CLIMATE_FILTERS)[number];
 
const SEASON_MONTHS: Record<'winter' | 'spring' | 'summer' | 'autumn', readonly Month[]> = {
    winter: [12, 1, 2],
    spring: [3, 4, 5],
    summer: [6, 7, 8],
    autumn: [9, 10, 11],
};
 
export function isClimateFilter(value: string): value is ClimateFilter {
    return CLIMATE_FILTERS.some((filter) => filter === value);
}
 
export function monthsForFilter(filter: ClimateFilter, bestMonths: readonly Month[]): readonly Month[] {
    switch (filter) {
        case 'best':
            return bestMonths;
        case 'none':
            return [];
        default:
            return SEASON_MONTHS[filter];
    }
}
 
export function findMonth(name: string): Month | null {
    return MONTHS.find((month) => formatMonth(month) === name.trim()) ?? null;
}
 
export function describeHighlight(names: readonly string[]): string {
    return names.length === 0
        ? 'У таблиці немає місяців, які потрібно підсвітити.'
        : `Підсвічено: ${names.join(', ')}.`;
}
 
export function setupClimateFilter(article: HTMLElement, item: Destination): void {
    const group = requireElement('.climate-filter', HTMLFieldSetElement, article);
    const status = requireElement('.climate-filter__status', HTMLParagraphElement, article);
    const rows = Array.from(article.querySelectorAll<HTMLTableRowElement>('.data-table tbody tr'));
 
    function apply(filter: ClimateFilter): void {
        const months = monthsForFilter(filter, item.bestMonths);
        const names: string[] = [];
        for (const row of rows) {
            const name = row.querySelector('th')?.textContent ?? '';
            const month = findMonth(name);
            const highlighted = month !== null && months.includes(month);
            row.dataset.highlight = String(highlighted);
            if (highlighted) {
                names.push(name);
            }
        }
        status.textContent = describeHighlight(names);
    }
 
    group.addEventListener('change', (event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement && isClimateFilter(target.value)) {
            apply(target.value);
        }
    });
 
    apply('best');
}
 