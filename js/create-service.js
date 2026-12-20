import { API_BASE_URL } from './config.js';
import { createHttpService } from './http-service.js';
import { DEFAULT_MOCK_OPTIONS, createMockService } from './mock-service.js';
export function createService(source, mockOptions = DEFAULT_MOCK_OPTIONS) {
    return source === 'api'
        ? createHttpService(API_BASE_URL)
        : createMockService(mockOptions);
}
//# sourceMappingURL=create-service.js.map