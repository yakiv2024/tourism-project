import { MONTHS, REGIONS } from './types/destination.js';
import type { Month, Region } from './types/destination.js';
import { SORT_KEYS } from './types/filter-state.js';
import type { SortKey } from './types/filter-state.js';
import { RATINGS } from './types/review.js';
import type { Rating } from './types/review.js';

export function isCategory(value: string): value is Region {
    return REGIONS.some((region) => region === value);
}

export function isCategoryFilter(value: string): value is Region | 'all' {
    return value === 'all' || isCategory(value);
}

export function isSortKey(value: string): value is SortKey {
    return SORT_KEYS.some((key) => key === value);
}

export function isMonth(value: number): value is Month {
    return MONTHS.some((month) => month === value);
}

export function isRating(value: number): value is Rating {
    return RATINGS.some((rating) => rating === value);
}
