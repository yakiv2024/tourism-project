import { describe, expect, it } from 'vitest';
import {
    buildImagePath,
    buildSquareSrcset,
    buildSrcset,
    buildWideSrcset,
    hasResponsiveImages,
} from '../src/image-sources.js';
 
describe('адреси зображень', () => {
    it('buildImagePath кодує ідентифікатор', () => {
        expect(buildImagePath('rome', 640)).toBe('images/rome-640.webp');
        expect(buildImagePath('a b', 320)).toBe('images/a%20b-320.webp');
    });
 
    it('buildSrcset перелічує всі ширини з дескрипторами w', () => {
        expect(buildSrcset('rome', [320, 640])).toBe(
            'images/rome-320.webp 320w, images/rome-640.webp 640w',
        );
    });
 
    it('buildWideSrcset і buildSquareSrcset використовують свої ширини', () => {
        expect(buildWideSrcset('rome')).toBe(
            'images/rome-wide-960.webp 960w, images/rome-wide-1440.webp 1440w',
        );
        expect(buildSquareSrcset('rome')).toBe(
            'images/rome-square-480.webp 480w, images/rome-square-720.webp 720w',
        );
    });
 
    it('hasResponsiveImages перевіряє, що основне зображення має очікуваний шлях', () => {
        expect(hasResponsiveImages('rome', 'images/rome-960.webp')).toBe(true);
        expect(hasResponsiveImages('rome', 'images/other.png')).toBe(false);
    });
});
 