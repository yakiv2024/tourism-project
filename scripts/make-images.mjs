import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const sources = {
    kyoto: 'kyoto-800w.jpg',
    rome: 'rome-800w.jpg',
    paris: 'paris-800w.jpg',
    bali: 'bali-800w.jpg',
    reykjavik: 'reykjavik-800w.jpg',
    'new-york': 'ny-800w.jpg',
    barcelona: 'barcelona-800w.jpg',
    'san-francisco': 'sanfrancisco-800w.jpg',
    jerusalem: 'jerusalem-800w.jpg',
    innsbruck: 'innsbruck-800w.jpg',
    jihlava: 'jihlava-800w.jpg',
    gdansk: 'gdansk-800w.jpg',
    marrakech: 'marrakech-800w.jpg',
    'cape-town': 'cape-town-800w.jpg',
};

const cardWidths = [320, 480, 640, 960];
const wideWidths = [960, 1440];
const squareWidths = [480, 720];
const allowUpscale = true;

async function crop(file, id, name, width, height) {
    await sharp(`images/${file}`)
        .resize({
            width,
            height,
            fit: 'cover',
            position: 'attention',
            withoutEnlargement: !allowUpscale,
        })
        .webp({ quality: 78 })
        .toFile(`images/${id}-${name}`);
}

await mkdir('images', { recursive: true });

for (const [id, file] of Object.entries(sources)) {
    for (const width of cardWidths) {
        await crop(file, id, `${width}.webp`, width, Math.round((width * 2) / 3));
    }
    for (const width of wideWidths) {
        await crop(file, id, `wide-${width}.webp`, width, Math.round((width * 9) / 16));
    }
    for (const width of squareWidths) {
        await crop(file, id, `square-${width}.webp`, width, width);
    }
    process.stdout.write(`${id}\n`);
}
