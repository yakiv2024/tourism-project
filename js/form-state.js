export function setPending(form, pending) {
    for (const button of form.querySelectorAll('button')) {
        button.disabled = pending;
    }
    if (pending) {
        form.setAttribute('aria-busy', 'true');
    }
    else {
        form.removeAttribute('aria-busy');
    }
}
//# sourceMappingURL=form-state.js.map