export const MIN_LATITUDE = -90;
export const MAX_LATITUDE = 90;
export const MIN_LONGITUDE = -180;
export const MAX_LONGITUDE = 180;

export interface Coordinates {
    readonly latitude: number;
    readonly longitude: number;
}

export function isLatitude(value: unknown): value is number {
    return typeof value === 'number' && value >= MIN_LATITUDE && value <= MAX_LATITUDE;
}

export function isLongitude(value: unknown): value is number {
    return typeof value === 'number' && value >= MIN_LONGITUDE && value <= MAX_LONGITUDE;
}

export function readCoordinates(source: {
    readonly latitude?: unknown;
    readonly longitude?: unknown;
}): Coordinates | null {
    const { latitude, longitude } = source;
    if (isLatitude(latitude) && isLongitude(longitude)) {
        return { latitude, longitude };
    }
    return null;
}

const DEGREES = new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
});

export function formatCoordinates({ latitude, longitude }: Coordinates): string {
    const latitudeSide = latitude >= 0 ? 'пн. ш.' : 'пд. ш.';
    const longitudeSide = longitude >= 0 ? 'сх. д.' : 'зх. д.';
    return `${DEGREES.format(Math.abs(latitude))}° ${latitudeSide}, ${DEGREES.format(Math.abs(longitude))}° ${longitudeSide}`;
}
