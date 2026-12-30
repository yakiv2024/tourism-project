import type { Destination } from './types/destination.js';
import { requireElement, todayIso } from './dom.js';
import { ADMIN_DEPENDENCIES, ADMIN_GROUP_RULES, ADMIN_RULES } from './validators.js';
import { createFormRules, showFieldError } from './form-validation.js';
import { attachValidation } from './form-timing.js';
import { PARSE_ERROR_MESSAGE, formDataToItem } from './form-data.js';
import { toNewDestination } from './destination-input.js';
import { setPending } from './form-state.js';
import { createService } from './create-service.js';
import { readDataSource, MUTATION_TIMEOUT_MS } from './config.js';
import { readMockOptions } from './mock-service.js';
import { describeSaveError } from './load-state.js';
import { buildDetailsUrl } from './format.js';

const form = requireElement('#item-form', HTMLFormElement);
const summary = requireElement('#item-form-summary', HTMLDivElement);
const status = requireElement('#form-status', HTMLParagraphElement);

const service = createService(
    readDataSource(new URL(window.location.href)),
    readMockOptions(window.location.search),
);

let known: readonly Destination[] = [];
service.getDestinations().then(
    (items) => {
        known = items;
    },
    () => undefined,
);

async function save(): Promise<void> {
    const parsed = formDataToItem(new FormData(form), 'new');
    if (!parsed.ok) {
        showFieldError(form, parsed.field, PARSE_ERROR_MESSAGE);
        status.textContent = 'Напрямок не додано: значення одного з полів не вдалося розібрати';
        return;
    }
    setPending(form, true);
    status.textContent = 'Збереження…';
    let redirecting = false;
    try {
        const created = await service.createDestination(
            toNewDestination(parsed.item),
            AbortSignal.timeout(MUTATION_TIMEOUT_MS),
        );
        const target = new URL(buildDetailsUrl(created.id, document.baseURI));
        target.searchParams.set('notice', 'created');
        redirecting = true;
        window.location.assign(target);
    } catch (error) {
        status.textContent = describeSaveError(error);
        console.error(error);
    } finally {
        if (!redirecting) {
            setPending(form, false);
        }
    }
}

attachValidation(form, {
    rules: createFormRules(ADMIN_RULES, ADMIN_GROUP_RULES, ADMIN_DEPENDENCIES),
    getContext: () => ({ items: known, currentId: null, today: todayIso() }),
    summary,
    onSuccess: () => {
        void save();
    },
});
