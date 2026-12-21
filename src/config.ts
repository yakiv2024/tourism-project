export type DataSource = 'api' | 'mock';
 
export const API_BASE_URL = 'http://localhost:3000/';
export const REQUEST_TIMEOUT_MS = 5000;
export const DETAILS_TIMEOUT_MS = 10000;
export const MUTATION_TIMEOUT_MS = 10000;
export const RETRY_ATTEMPTS = 3;
export const RETRY_BASE_DELAY_MS = 500;
 
const LOCAL_HOSTS: readonly string[] = ['localhost', '127.0.0.1'];
 
export function readDataSource(url: URL): DataSource {
    const requested = url.searchParams.get('source');
    if (requested === 'api' || requested === 'mock') {
        return requested;
    }
    return LOCAL_HOSTS.includes(url.hostname) ? 'api' : 'mock';
}
 