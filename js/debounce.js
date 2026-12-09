// Відкладає виклик, доки між викликами не мине delayMs.
// timerId живе в замиканні й спільний для всіх викликів повернутої функції.
// Args – кортеж типів параметрів переданої функції, тому типи не губляться.
export function debounce(callback, delayMs) {
    let timerId;
    return (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => callback(...args), delayMs);
    };
}
//# sourceMappingURL=debounce.js.map