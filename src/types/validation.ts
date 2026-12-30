import type { Destination } from './destination.js';

// Контекст правила: усе, чого функція не може дізнатися із самого значення.
export interface ValidationContext {
    items: readonly Destination[];
    currentId: string | null;
    today: string;
    values: Readonly<Record<string, unknown>>;
}

// Правило повертає текст помилки або порожній рядок.
export type Validator = (value: string, context: ValidationContext) => string;

// Правило для групи прапорців отримує масив позначених значень.
export type GroupValidator = (values: readonly string[], context: ValidationContext) => string;
