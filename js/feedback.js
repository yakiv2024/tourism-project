// точка входу форми відгуку на сторінці деталей
import { requireElement, todayIso } from './dom.js';
import { REVIEW_DEPENDENCIES, REVIEW_GROUP_RULES, REVIEW_RULES } from './validators.js';
import { createFormRules } from './form-validation.js';
import { attachValidation } from './form-timing.js';
import { formDataToReview } from './form-data.js';
const form = requireElement('#review-form', HTMLFormElement);
const summary = requireElement('#review-form-summary', HTMLDivElement);
const status = requireElement('#review-status', HTMLParagraphElement);
attachValidation(form, {
    rules: createFormRules(REVIEW_RULES, REVIEW_GROUP_RULES, REVIEW_DEPENDENCIES),
    // правила відгуку не звертаються до каталогу, тому items порожній
    getContext: () => ({ items: [], currentId: null, today: todayIso() }),
    summary,
    onSuccess: () => {
        const review = formDataToReview(new FormData(form));
        const author = review.authorName === null ? '' : `, ${review.authorName}`;
        status.textContent = `Дякуємо${author}! Відгук з оцінкою ${review.rating ?? '–'} отримано.`;
        form.reset();
    },
});
//# sourceMappingURL=feedback.js.map