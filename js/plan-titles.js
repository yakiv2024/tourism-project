export async function loadMissingTitles(service, ids, titles) {
    const missing = ids.filter((id) => !titles.has(id));
    const results = await Promise.allSettled(missing.map((id) => service.getDestination(id)));
    for (const result of results) {
        if (result.status === 'fulfilled') {
            titles.set(result.value.id, result.value.title);
        }
    }
}
//# sourceMappingURL=plan-titles.js.map