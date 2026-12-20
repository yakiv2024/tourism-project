import type { DestinationService } from './destination-service.js';
import type { DataSource } from './config.js';
import { API_BASE_URL } from './config.js';
import { createHttpService } from './http-service.js';
import { DEFAULT_MOCK_OPTIONS, createMockService } from './mock-service.js';
import type { MockOptions } from './mock-service.js';
 
export function createService(
    source: DataSource,
    mockOptions: MockOptions = DEFAULT_MOCK_OPTIONS,
): DestinationService {
    return source === 'api'
        ? createHttpService(API_BASE_URL)
        : createMockService(mockOptions);
}
 