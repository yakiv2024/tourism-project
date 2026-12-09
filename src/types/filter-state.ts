import type { Region } from './destination.js';
 
// Ключі збігаються з атрибутами name полів форми фільтрів.
export const SORT_KEYS = ['title-asc', 'price-asc', 'price-desc', 'date-desc'] as const;
 
export type SortKey = (typeof SORT_KEYS)[number];
 
export interface FilterState {
  query: string;
  category: Region | 'all';
  sort: SortKey;
}
 
export const DEFAULT_STATE: FilterState = {
  query: '',
  category: 'all',
  sort: 'title-asc',
};
 
// Функція порівняння двох елементів одного типу.
export type Comparator<T> = (a: T, b: T) => number;
 