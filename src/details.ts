import type { ClimateRow, Destination } from './types/destination.js';
import type { Review } from './types/review.js';
import type { DetailsData } from './details-loader.js';
import { createCard } from './card.js';
import { requireElement } from './dom.js';
import {
    SQUARE_SIZES,
    WIDE_SIZES,
    buildSquareSrcset,
    buildWideSrcset,
    hasResponsiveImages,
} from './image-sources.js';
import {
    formatAvailability,
    formatCategory,
    formatDate,
    formatMonth,
    formatPrecipitation,
    formatPrice,
    formatTemperature,
} from './format.js';
import { setTransitionName } from './motion.js';
import { setImageSource } from './safe-image.js';
import { createMapLink } from './map-link.js';
import { formatCoordinates, readCoordinates } from './coordinates.js';
import { setupClimateFilter } from './climate-highlight.js';

function createSpecRow(term: string, value: string | Node): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'specs__row';
    const dt = document.createElement('dt');
    dt.className = 'specs__term';
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.className = 'specs__value';
    dd.append(value);
    row.append(dt, dd);
    return row;
}

function createPrice(price: number): HTMLDataElement {
    const element = document.createElement('data');
    element.className = 'specs__price';
    element.value = String(price);
    element.textContent = formatPrice(price);
    return element;
}

function createDate(addedAt: string): HTMLTimeElement {
    const element = document.createElement('time');
    element.dateTime = addedAt;
    element.textContent = formatDate(addedAt);
    return element;
}

function createClimateRow(entry: ClimateRow): HTMLTableRowElement {
    const row = document.createElement('tr');
    const month = document.createElement('th');
    month.scope = 'row';
    month.textContent = entry.month;
    const temperature = document.createElement('td');
    temperature.className = 'data-table__number';
    temperature.textContent = formatTemperature(entry.temperature);
    const precipitation = document.createElement('td');
    precipitation.className = 'data-table__number';
    precipitation.textContent = formatPrecipitation(entry.precipitation);
    row.append(month, temperature, precipitation);
    return row;
}

export function createDetails(item: Destination, template: HTMLTemplateElement): HTMLElement {
    const fragment = document.importNode(template.content, true);
    const article = requireElement('.destination', HTMLElement, fragment);
    article.dataset.id = item.id;
    article.dataset.inStock = String(item.inStock);

    requireElement('.destination__title', HTMLHeadingElement, article).textContent = item.title;

    const image = requireElement('.destination__image', HTMLImageElement, article);
    if (hasResponsiveImages(item.id, item.image)) {
        const wide = requireElement('.destination__source-wide', HTMLSourceElement, article);
        wide.srcset = buildWideSrcset(item.id);
        wide.sizes = WIDE_SIZES;
        const square = requireElement('.destination__source-square', HTMLSourceElement, article);
        square.srcset = buildSquareSrcset(item.id);
        square.sizes = SQUARE_SIZES;
        setImageSource(image, `images/${encodeURIComponent(item.id)}-square-720.webp`);
    } else {
        article.querySelector('.destination__source-wide')?.remove();
        article.querySelector('.destination__source-square')?.remove();
        image.removeAttribute('width');
        image.removeAttribute('height');
        setImageSource(image, item.image);
    }
    image.alt = item.imageAlt;
    setTransitionName(image, item.id);
    requireElement('.destination__caption', HTMLElement, article).textContent = item.imageAlt;

    const specs = requireElement('.specs', HTMLDListElement, article);
    specs.append(
        createSpecRow('Регіон', formatCategory(item.category)),
        createSpecRow('Денний бюджет', createPrice(item.price)),
        createSpecRow('Найкращий сезон', formatMonth(item.bestMonth)),
        createSpecRow('Статус', formatAvailability(item.inStock)),
        createSpecRow('Код напрямку', item.itemCode ?? '–'),
        createSpecRow('Додано до каталогу', createDate(item.addedAt)),
    );

    const coordinates = readCoordinates(item);
    if (coordinates !== null) {
        specs.append(createSpecRow('Координати', formatCoordinates(coordinates)));
    }
    const mapLink = createMapLink(item.mapUrl, document.baseURI, 'Показати на карті');
    if (mapLink !== null) {
        specs.append(createSpecRow('Карта', mapLink));
    }

    requireElement('.destination__description', HTMLParagraphElement, article).textContent =
        item.description;
    requireElement('.data-table caption', HTMLTableCaptionElement, article).textContent =
        `Клімат за сезонами: ${item.title}`;
    requireElement('.data-table tbody', HTMLTableSectionElement, article).append(
        ...item.climate.map(createClimateRow),
    );
    setupClimateFilter(article, item);

    return article;
}

export function createNotFound(): HTMLElement {
    const section = document.createElement('section');
    section.className = 'not-found';
    const title = document.createElement('h1');
    title.textContent = 'Позицію не знайдено';
    const text = document.createElement('p');
    text.textContent =
        'Такого напрямку немає в каталозі. Перевірте адресу або поверніться до каталогу.';
    const back = document.createElement('p');
    const link = document.createElement('a');
    link.href = 'index.html';
    link.className = 'button button--secondary';
    link.textContent = 'Повернутися до каталогу';
    back.append(link);
    section.append(title, text, back);
    return section;
}

export function createFailure(message: string, onRetry?: () => void): HTMLElement {
    const section = document.createElement('section');
    section.className = 'not-found not-found--failure';
    section.setAttribute('role', 'alert');
    const title = document.createElement('h1');
    title.textContent = 'Не вдалося завантажити напрямок';
    const text = document.createElement('p');
    text.textContent = message;
    const actions = document.createElement('p');
    actions.className = 'not-found__actions';
    if (onRetry !== undefined) {
        const retryButton = document.createElement('button');
        retryButton.type = 'button';
        retryButton.className = 'button button--primary';
        retryButton.textContent = 'Повторити';
        retryButton.addEventListener('click', onRetry);
        actions.append(retryButton);
    }
    const link = document.createElement('a');
    link.href = 'index.html';
    link.className = 'button button--secondary';
    link.textContent = 'Повернутися до каталогу';
    actions.append(link);
    section.append(title, text, actions);
    return section;
}

function createReviewItem(review: Review): HTMLLIElement {
    const item = document.createElement('li');
    item.className = 'traveler-reviews__item';
    const author = document.createElement('h3');
    author.className = 'traveler-reviews__author';
    author.textContent = `${review.author}, оцінка ${review.rating} із 5`;
    const text = document.createElement('p');
    text.textContent = review.text;
    const date = document.createElement('p');
    date.className = 'traveler-reviews__date';
    date.append(createDate(review.date));
    item.append(author, text, date);
    return item;
}

export function createReviews(reviews: readonly Review[] | null): HTMLElement {
    if (reviews === null || reviews.length === 0) {
        const message = document.createElement('p');
        message.className = 'traveler-reviews__message';
        message.textContent =
            reviews === null ? 'Відгуки тимчасово недоступні' : 'Відгуків поки немає';
        return message;
    }
    const list = document.createElement('ul');
    list.className = 'traveler-reviews__list';
    list.append(...reviews.map(createReviewItem));
    return list;
}

export function createRelated(
    related: readonly Destination[],
    cardTemplate: HTMLTemplateElement,
): HTMLElement {
    if (related.length === 0) {
        const message = document.createElement('p');
        message.textContent = 'Схожих напрямків поки немає';
        return message;
    }
    const list = document.createElement('ul');
    list.className = 'catalog__list related__list';
    list.append(
        ...related.map((item, index) =>
            createCard(item, cardTemplate, { withActions: false, staggerIndex: index }),
        ),
    );
    return list;
}

export function renderDetails(
    root: HTMLElement,
    data: DetailsData,
    template: HTMLTemplateElement,
    cardTemplate: HTMLTemplateElement,
): void {
    const article = createDetails(data.item, template);
    requireElement('.traveler-reviews__content', HTMLDivElement, article).replaceChildren(
        createReviews(data.reviews),
    );
    requireElement('.related__content', HTMLDivElement, article).replaceChildren(
        createRelated(data.related, cardTemplate),
    );
    root.replaceChildren(article);
}
