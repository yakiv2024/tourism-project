// Пошук обов'язкового елемента: якщо його немає, помилка видна одразу в консолі,
// а не перетворюється на «мовчазну» порожню сторінку.
export function requireElement(selector, root = document) {
    const element = root.querySelector(selector);
    if (element === null) {
        throw new Error(`Не знайдено обов'язковий елемент: ${selector}`);
    }
    return element;
}
// повідомлення «не знайдено» з посиланням для будь-якої сторінки
export function createNotFoundMessage(text, href, linkText) {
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
export function todayIso(now = new Date()) {
    const pad = (number) => String(number).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
//# sourceMappingURL=dom.js.map