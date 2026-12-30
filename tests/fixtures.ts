import type { Destination, NewDestination } from '../src/types/destination.js';
 
export function makeNewDestination(overrides: Partial<NewDestination> = {}): NewDestination {
    return {
        title: 'Тестове місто',
        category: 'europe',
        price: 100,
        addedAt: '2026-01-01',
        bestMonth: 6,
        bestMonths: [6, 7],
        inStock: true,
        itemCode: 'TS-001',
        image: 'images/test-960.webp',
        imageSmall: 'images/test-320.webp',
        imageAlt: 'Тестове зображення міста',
        description: 'Опис тестового напрямку для перевірок',
        climate: [{ month: 'Січень', temperature: 1, precipitation: 10 }],
        ...overrides,
    };
}
 
export function makeDestination(overrides: Partial<Destination> = {}): Destination {
    return { ...makeNewDestination(), id: 'test', ...overrides };
}
 
export function makeCatalog(): readonly Destination[] {
    return [
        makeDestination({
            id: 'rome',
            title: 'Рим',
            category: 'europe',
            price: 150,
            addedAt: '2026-03-02',
            description: 'Вічне місто з античною архітектурою',
        }),
        makeDestination({
            id: 'kyoto',
            title: 'Кіото',
            category: 'asia',
            price: 120,
            addedAt: '2026-02-14',
            description: 'Місто тисячі храмів',
        }),
        makeDestination({
            id: 'bali',
            title: 'Балі',
            category: 'asia',
            price: 80,
            addedAt: '2026-04-20',
            inStock: false,
            itemCode: null,
            description: 'Острів із рисовими терасами',
        }),
        makeDestination({
            id: 'cape-town',
            title: 'Кейптаун',
            category: 'africa',
            price: 95,
            addedAt: '2026-01-10',
            description: 'Місто біля Столової гори',
        }),
    ];
}
 