import { ParseError } from './errors.js';
import { isCategory, isMonth, isRating } from './guards.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isString(value) {
    return typeof value === 'string';
}
function isNumber(value) {
    return typeof value === 'number' && Number.isFinite(value);
}
function isMonthValue(value) {
    return isNumber(value) && isMonth(value);
}
function isArrayOf(value, isItem) {
    if (!Array.isArray(value)) {
        return false;
    }
    const values = value;
    return values.every(isItem);
}
export function isClimateRow(value) {
    return isRecord(value)
        && isString(value.month)
        && isNumber(value.temperature)
        && isNumber(value.precipitation);
}
export function isDestination(value) {
    return isRecord(value)
        && isString(value.id)
        && isString(value.title)
        && isString(value.category) && isCategory(value.category)
        && isNumber(value.price)
        && isString(value.addedAt)
        && isMonthValue(value.bestMonth)
        && isArrayOf(value.bestMonths, isMonthValue)
        && typeof value.inStock === 'boolean'
        && (value.itemCode === null || isString(value.itemCode))
        && isString(value.image)
        && isString(value.imageSmall)
        && isString(value.imageAlt)
        && isString(value.description)
        && isArrayOf(value.climate, isClimateRow);
}
export function isReview(value) {
    return isRecord(value)
        && isString(value.id)
        && isString(value.destinationId)
        && isString(value.author)
        && isNumber(value.rating) && isRating(value.rating)
        && isString(value.text)
        && isString(value.date);
}
function parseJson(json) {
    try {
        return JSON.parse(json);
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
}
export function parseList(json, isItem) {
    const data = parseJson(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = parseJson(json);
    return isItem(data) ? data : null;
}
function isCount(value) {
    return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}
export function parsePageResponse(json, isItem) {
    const body = parseJson(json);
    if (!isRecord(body)) {
        return null;
    }
    const { data, pages, items, prev } = body;
    if (!Array.isArray(data) || !isCount(pages) || !isCount(items)) {
        return null;
    }
    if (prev !== null && !isCount(prev)) {
        return null;
    }
    const values = data;
    return {
        data: values.filter(isItem),
        page: prev === null ? 1 : prev + 1,
        pages: Math.max(1, pages),
        total: items,
    };
}
//# sourceMappingURL=parse.js.map