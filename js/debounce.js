// відкладає виклик, доки між викликами не мине delayMs
// timerId живе в замиканні й спільний для всіх викликів повернутої функції
export function debounce(callback, delayMs) {
    let timerId = null;
    return (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => callback(...args), delayMs);
    };
}
//# sourceMappingURL=debounce.js.map