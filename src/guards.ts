// Функції-перевірки переліків моделі: приймають довільне значення з форми чи адреси
// й або звужують його до типу моделі, або відхиляють.
// Допустимі значення беруться з масивів у src/types, тому їх не доводиться повторювати.
import { MONTHS, REGIONS } from './types/destination.js';
import type { Month, Region } from './types/destination.js';
import { SORT_KEYS } from './types/filter-state.js';
import type { SortKey } from './types/filter-state.js';
 
// some з порівнянням ===, а не includes: includes масиву літералів не приймає довільний рядок
export function isCategory(value: string): value is Region {
    return REGIONS.some((region) => region === value);
}
 
// у фільтрі до регіонів додається значення «усі регіони»
export function isCategoryFilter(value: string): value is Region | 'all' {
    return value === 'all' || isCategory(value);
}
 
export function isSortKey(value: string): value is SortKey {
    return SORT_KEYS.some((key) => key === value);
}
 
export function isMonth(value: number): value is Month {
    return MONTHS.some((month) => month === value);
}
 