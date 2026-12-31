import type { ClimateRow, Destination, Month } from './types/destination.js';
import type { Review } from './types/review.js';
import type { Page } from './types/catalog-query.js';
import { ParseError } from './errors.js';
import { isCategory, isMonth, isRating } from './guards.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
    return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

function isMonthValue(value: unknown): value is Month {
    return isNumber(value) && isMonth(value);
}

function isArrayOf<T>(value: unknown, isItem: (item: unknown) => item is T): value is readonly T[] {
    if (!Array.isArray(value)) {
        return false;
    }
    const values: readonly unknown[] = value;
    return values.every(isItem);
}

export function isClimateRow(value: unknown): value is ClimateRow {
    return (
        isRecord(value) &&
        isString(value.month) &&
        isNumber(value.temperature) &&
        isNumber(value.precipitation)
    );
}

export function isDestination(value: unknown): value is Destination {
    return (
        isRecord(value) &&
        isString(value.id) &&
        isString(value.title) &&
        isString(value.category) &&
        isCategory(value.category) &&
        isNumber(value.price) &&
        isString(value.addedAt) &&
        isMonthValue(value.bestMonth) &&
        isArrayOf(value.bestMonths, isMonthValue) &&
        typeof value.inStock === 'boolean' &&
        (value.itemCode === null || isString(value.itemCode)) &&
        isString(value.image) &&
        isString(value.imageSmall) &&
        isString(value.imageAlt) &&
        isString(value.description) &&
        isArrayOf(value.climate, isClimateRow) &&
        (value.mapUrl === undefined || isString(value.mapUrl)) &&
        (value.latitude === undefined || isNumber(value.latitude)) &&
        (value.longitude === undefined || isNumber(value.longitude))
    );
}

export function isReview(value: unknown): value is Review {
    return (
        isRecord(value) &&
        isString(value.id) &&
        isString(value.destinationId) &&
        isString(value.author) &&
        isNumber(value.rating) &&
        isRating(value.rating) &&
        isString(value.text) &&
        isString(value.date)
    );
}

function parseJson(json: string): unknown {
    try {
        return JSON.parse(json);
    } catch (error) {
        throw new ParseError({ cause: error });
    }
}

export function parseList<T>(json: string, isItem: (value: unknown) => value is T): T[] {
    const data = parseJson(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values: readonly unknown[] = data;
    return values.filter(isItem);
}

export function parseOne<T>(json: string, isItem: (value: unknown) => value is T): T | null {
    const data = parseJson(json);
    return isItem(data) ? data : null;
}

function isCount(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function parsePageResponse<T>(
    json: string,
    isItem: (value: unknown) => value is T,
): Page<T> | null {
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
    const values: readonly unknown[] = data;
    return {
        data: values.filter(isItem),
        page: prev === null ? 1 : prev + 1,
        pages: Math.max(1, pages),
        total: items,
    };
}
