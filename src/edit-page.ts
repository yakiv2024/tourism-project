import type { Destination } from './types/destination.js';
import { createNotFoundMessage, requireElement, todayIso } from './dom.js';
import { ADMIN_DEPENDENCIES, ADMIN_GROUP_RULES, ADMIN_RULES } from './validators.js';
import { createFormRules, showFieldError } from './form-validation.js';
import { attachValidation } from './form-timing.js';
import { PARSE_ERROR_MESSAGE, fillForm, formDataToItem } from './form-data.js';
import { readItemId } from './form-values.js';
import { toEditedDestination } from './destination-input.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { setPending } from './form-state.js';
import { createService } from './create-service.js';
import {
    DETAILS_TIMEOUT_MS,
    MUTATION_TIMEOUT_MS,
    RETRY_ATTEMPTS,
    RETRY_BASE_DELAY_MS,
    readDataSource,
} from './config.js';
import { NotFoundError } from './errors.js';
import { readMockOptions } from './mock-service.js';
import { describeError, describeSaveError } from './load-state.js';
import { retry } from './retry.js';
import { buildDetailsUrl } from './format.js';

const form = requireElement('#edit-form', HTMLFormElement);
const summary = requireElement('#item-form-summary', HTMLDivElement);
const intro = requireElement('.admin-edit__intro', HTMLParagraphElement);
const crumb = requireElement('.breadcrumbs__item[aria-current="page"]', HTMLLIElement);
const status = requireElement('#form-status', HTMLParagraphElement);
const errorBox = requireElement('#edit-error', HTMLElement);
const errorText = requireElement('#edit-error-text', HTMLParagraphElement);
const retryButton = requireElement('#edit-retry', HTMLButtonElement);
const deleteButton = requireElement('#delete-button', HTMLButtonElement);
const dialog = requireElement('#delete-dialog', HTMLDialogElement);
const dialogText = requireElement('#delete-text', HTMLParagraphElement);

const service = createService(
    readDataSource(new URL(window.location.href)),
    readMockOptions(window.location.search),
);

let original: Destination | null = null;
let known: readonly Destination[] = [];

function showNotFound(): void {
    form.replaceWith(
        createNotFoundMessage(
            'Напрямку з такою адресою немає в каталозі. Оберіть напрямок у таблиці адміністрування.',
            'admin.html',
            'Повернутися до адміністрування',
        ),
    );
    errorBox.hidden = true;
    intro.textContent = 'Немає даних для редагування.';
    crumb.textContent = 'Позицію не знайдено';
    document.title = 'Позицію не знайдено – Світ Подорожей';
}

function showItem(item: Destination): void {
    original = item;
    fillForm(form, item, document.baseURI);
    intro.textContent = `Зміна даних напрямку ${item.title}.`;
    crumb.textContent = `Редагування: ${item.title}`;
    document.title = `Редагування: ${item.title} – Світ Подорожей`;
    errorBox.hidden = true;
    form.hidden = false;
}

async function load(id: string): Promise<void> {
    errorBox.hidden = true;
    intro.textContent = 'Завантаження даних напрямку…';
    try {
        const item = await retry(
            () => service.getDestination(id, AbortSignal.timeout(DETAILS_TIMEOUT_MS)),
            { attempts: RETRY_ATTEMPTS, baseDelayMs: RETRY_BASE_DELAY_MS },
        );
        showItem(item);
        service.getDestinations().then(
            (items) => {
                known = items;
            },
            () => undefined,
        );
    } catch (error) {
        if (error instanceof NotFoundError) {
            showNotFound();
            return;
        }
        const info = describeError(error);
        intro.textContent = 'Дані напрямку не завантажено.';
        errorText.textContent = info.message;
        retryButton.hidden = !info.canRetry;
        errorBox.hidden = false;
        console.error(error);
    }
}

function redirect(path: string, notice: string, id: string | null): void {
    const target = new URL(
        id === null ? path : buildDetailsUrl(id, document.baseURI),
        document.baseURI,
    );
    target.searchParams.set('notice', notice);
    window.location.assign(target);
}

async function run(
    pendingText: string,
    action: (item: Destination, signal: AbortSignal) => Promise<void>,
): Promise<void> {
    if (original === null) {
        return;
    }
    setPending(form, true);
    status.textContent = pendingText;
    let redirecting = false;
    try {
        await action(original, AbortSignal.timeout(MUTATION_TIMEOUT_MS));
        redirecting = true;
    } catch (error) {
        status.textContent = describeSaveError(error);
        console.error(error);
    } finally {
        if (!redirecting) {
            setPending(form, false);
        }
    }
}

async function save(item: Destination): Promise<void> {
    const parsed = formDataToItem(new FormData(form), item.id);
    if (!parsed.ok) {
        showFieldError(form, parsed.field, PARSE_ERROR_MESSAGE);
        status.textContent = 'Зміни не прийнято: значення одного з полів не вдалося розібрати';
        return;
    }
    const patch = diffItem(item, toEditedDestination(parsed.item, item, document.baseURI));
    if (isEmptyPatch(patch)) {
        status.textContent = 'Змін немає';
        return;
    }
    await run('Збереження…', async (current, signal) => {
        await service.updateDestination(current.id, patch, signal);
        redirect('details.html', 'updated', current.id);
    });
}

async function remove(): Promise<void> {
    await run('Видалення…', async (current, signal) => {
        await service.deleteDestination(current.id, signal);
        redirect('index.html', 'deleted', null);
    });
}

const id = readItemId(window.location.search);

if (id === null) {
    showNotFound();
} else {
    void load(id);

    attachValidation(form, {
        rules: createFormRules(ADMIN_RULES, ADMIN_GROUP_RULES, ADMIN_DEPENDENCIES),
        getContext: () => ({ items: known, currentId: original?.id ?? null, today: todayIso() }),
        summary,
        onSuccess: () => {
            if (original !== null) {
                void save(original);
            }
        },
        onReset: () => {
            if (original !== null) {
                fillForm(form, original, document.baseURI);
            }
        },
    });

    retryButton.addEventListener('click', () => {
        void load(id);
    });

    deleteButton.addEventListener('click', () => {
        if (original === null) {
            return;
        }
        dialogText.textContent = `Напрямок «${original.title}» і його відгуки буде видалено без можливості відновлення.`;
        dialog.returnValue = '';
        dialog.showModal();
    });

    dialog.addEventListener('close', () => {
        if (dialog.returnValue === 'confirm') {
            void remove();
        }
    });
}
