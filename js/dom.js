export function requireElement(selector, type, root = document) {
    const element = root.querySelector(selector);
    if (!(element instanceof type)) {
        throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
    }
    return element;
}
export function requireElements(selector, type, root = document) {
    return Array.from(root.querySelectorAll(selector)).filter((element) => element instanceof type);
}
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
export function todayIso(now = new Date()) {
    const pad = (number) => String(number).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
//# sourceMappingURL=dom.js.map