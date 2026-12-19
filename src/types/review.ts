export const RATINGS = [1, 2, 3, 4, 5] as const;

export type Rating = (typeof RATINGS)[number];

export interface Review {
    readonly id: string;
    readonly destinationId: string;
    author: string;
    rating: Rating;
    text: string;
    date: string;
}
