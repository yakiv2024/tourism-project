export function setPending(form: HTMLFormElement, pending: boolean): void {
    for (const button of form.querySelectorAll('button')) {
        button.disabled = pending;
    }
    if (pending) {
        form.setAttribute('aria-busy', 'true');
    } else {
        form.removeAttribute('aria-busy');
    }
}
 