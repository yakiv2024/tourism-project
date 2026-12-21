import { HttpError, NetworkError, NotFoundError, ParseError, isTimeoutError } from './errors.js';
export function toListState(items) {
    return items.length === 0 ? { status: 'empty' } : { status: 'success', data: items };
}
export function toErrorState(error) {
    return { status: 'error', ...describeError(error) };
}
export function describeError(error) {
    if (error instanceof NotFoundError) {
        return { message: 'Позицію не знайдено', canRetry: false };
    }
    if (error instanceof NetworkError) {
        return { message: 'Немає з’єднання із сервером. Перевірте мережу.', canRetry: true };
    }
    if (isTimeoutError(error)) {
        return { message: 'Сервер не відповідає.', canRetry: true };
    }
    if (error instanceof HttpError && error.status >= 500) {
        return { message: 'Сервер тимчасово недоступний.', canRetry: true };
    }
    if (error instanceof ParseError) {
        return { message: 'Сервер повернув некоректні дані.', canRetry: false };
    }
    return { message: 'Не вдалося завантажити дані.', canRetry: true };
}
export function describeSaveError(error) {
    if (error instanceof NotFoundError) {
        return 'Напрямок уже не існує. Можливо, його видалили в іншій вкладці.';
    }
    if (error instanceof NetworkError) {
        return 'Немає з’єднання із сервером. Зміни не збережено.';
    }
    if (isTimeoutError(error)) {
        return 'Сервер не відповідає. Невідомо, чи збережено зміни, перевірте каталог.';
    }
    if (error instanceof HttpError && error.status >= 500) {
        return 'Сервер тимчасово недоступний. Зміни не збережено.';
    }
    if (error instanceof ParseError) {
        return 'Сервер повернув некоректну відповідь. Перевірте каталог.';
    }
    return 'Не вдалося зберегти зміни.';
}
//# sourceMappingURL=load-state.js.map