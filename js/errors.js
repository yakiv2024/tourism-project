export class ServiceError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = 'ServiceError';
    }
}
export class NotFoundError extends ServiceError {
    id;
    constructor(id) {
        super(`Напрямок «${id}» не знайдено`);
        this.name = 'NotFoundError';
        this.id = id;
    }
}
export class HttpError extends ServiceError {
    status;
    constructor(status, url) {
        super(`Сервер відповів ${status} на запит ${url}`);
        this.name = 'HttpError';
        this.status = status;
    }
}
export class NetworkError extends ServiceError {
    constructor(options) {
        super('Немає відповіді від сервера', options);
        this.name = 'NetworkError';
    }
}
export class ParseError extends ServiceError {
    constructor(options) {
        super('Відповідь сервера має неправильний формат', options);
        this.name = 'ParseError';
    }
}
export function isAbortError(error) {
    return error instanceof DOMException
        && (error.name === 'AbortError' || error.name === 'TimeoutError');
}
export function isTimeoutError(error) {
    return error instanceof DOMException && error.name === 'TimeoutError';
}
//# sourceMappingURL=errors.js.map