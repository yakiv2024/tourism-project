import { MONTHS, REGIONS } from './types/destination.js';
import { SORT_KEYS } from './types/filter-state.js';
import { RATINGS } from './types/review.js';
export function isCategory(value) {
    return REGIONS.some((region) => region === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isCategory(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
export function isMonth(value) {
    return MONTHS.some((month) => month === value);
}
export function isRating(value) {
    return RATINGS.some((rating) => rating === value);
}
//# sourceMappingURL=guards.js.map