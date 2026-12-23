import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { compileStandalone } from '../../packages/build-tools/standalone.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = path.resolve(root, '../AI应用智能批改与智能体协同-独立包');
const outFile = path.join(outDir, 'index.html');

await mkdir(outDir, { recursive: true });
const html = await compileStandalone({
  build,
  plugins: [react()],
  root,
  entry: 'src/ai-center/standalone-main.jsx',
  template: 'dev.html',
});
await writeFile(outFile, html, 'utf8');
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Built standalone AI center package: ${outFile} (${kb} KB)`);
