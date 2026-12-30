import type { DestinationService } from './destination-service.js';
 
export async function loadMissingTitles(
    service: DestinationService,
    ids: readonly string[],
    titles: Map<string, string>,
): Promise<void> {
    const missing = ids.filter((id) => !titles.has(id));
    const results = await Promise.allSettled(missing.map((id) => service.getDestination(id)));
    for (const result of results) {
        if (result.status === 'fulfilled') {
            titles.set(result.value.id, result.value.title);
        }
    }
}
 