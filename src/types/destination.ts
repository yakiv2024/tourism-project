// Модель туристичного напрямку: словник docs/model.md, записаний типами.
// Назви полів збігаються з атрибутами name форм, ключами в data.ts і майбутнього JSON.

// Перелік потрібен і типу, і коду, що виконується, тому зберігається масивом.
export const REGIONS = ['europe', 'asia', 'north-america', 'africa'] as const;

// 'europe' | 'asia' | 'north-america' | 'africa'
export type Region = (typeof REGIONS)[number];

export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

// 1 | 2 | ... | 12
export type Month = (typeof MONTHS)[number];

// Рядок таблиці клімату на сторінці деталей.
export interface ClimateRow {
    month: string;
    temperature: number;
    precipitation: number;
}

export interface Destination {
    readonly id: string;
    title: string;
    category: Region;
    price: number;
    addedAt: string;
    bestMonth: Month;
    bestMonths: readonly Month[];
    inStock: boolean;
    itemCode: string | null;
    image: string;
    imageSmall: string;
    imageAlt: string;
    description: string;
    climate: readonly ClimateRow[];
    mapUrl?: string;
    latitude?: number;
    longitude?: number;
}

// Новий напрямок ще не має ідентифікатора, тому тип будується з моделі.
export type NewDestination = Omit<Destination, 'id'>;
