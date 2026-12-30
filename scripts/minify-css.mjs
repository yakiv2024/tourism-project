import { readFile, writeFile } from 'node:fs/promises';
 
const source = await readFile('css/main.css', 'utf8');
const minified = source
    .replace(/^\uFEFF/, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();
 
await writeFile('css/main.min.css', `${minified}\n`, 'utf8');
console.log(`main.css ${Buffer.byteLength(source)} Б -> main.min.css ${Buffer.byteLength(minified)} Б`);
 