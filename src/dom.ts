// Пошук обов'язкового елемента. Другий параметр – клас очікуваного елемента:
// перевірка instanceof виконується під час виконання і водночас звужує тип результату.
// Якщо елемента немає або він іншого типу, помилка видна одразу й називає селектор.
 
// тимчасове перевантаження для модулів, що ще на JavaScript; вилучається в завершальному коміті
export function requireElement(selector: string): Element;
export function requireElement<T extends Element>(
    selector: string,
    type: new () => T,
    root?: ParentNode,
): T;
export function requireElement(
    selector: string,
    type: new () => Element = Element,
    root: ParentNode = document,
): Element {
    const element = root.querySelector(selector);
    if (!(element instanceof type)) {
        throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
    }
    return element;
}
 
// усі елементи за селектором, відфільтровані за класом: масив точного типу без твердження
export function requireElements<T extends Element>(
    selector: string,
    type: new () => T,
    root: ParentNode = document,
): T[] {
    return Array.from(root.querySelectorAll(selector)).filter(
        (element): element is T => element instanceof type,
    );
}
 
// повідомлення «не знайдено» з посиланням для будь-якої сторінки
export function createNotFoundMessage(
    text: string,
    href: string,
    linkText: string,
): HTMLElement {
    const section = document.createElement('section');
    section.className = 'not-found';
    const title = document.createElement('h2');
    title.textContent = 'Позицію не знайдено';
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    const link = document.createElement('a');
    link.href = href;
    link.className = 'button button--secondary';
    link.textContent = linkText;
    section.append(title, paragraph, link);
    return section;
}
 
// дата РРРР-ММ-ДД за місцевим часом; обчислюється в точці входу й передається в правила
export function todayIso(now: Date = new Date()): string {
    const pad = (number: number): string => String(number).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
 