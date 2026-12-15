import { cp, mkdir, rm } from 'node:fs/promises';

const outputDir = new URL('../dist/', import.meta.url);
const sourceFile = new URL('../index.html', import.meta.url);

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });
await cp(sourceFile, new URL('index.html', outputDir));

console.log('Static Sadhana Sanctum site generated in dist/.');
