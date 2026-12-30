import { readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Writes sw.js with the list of built files, whose names change with every build.
const offline = {
  name: 'offline',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const files = ['./', ...Object.keys(bundle).filter((file) => file !== 'index.html')];
    const source = `const BUILD = ${Date.now()};\nconst FILES = ${JSON.stringify(files)};\n${readFileSync('src/pwa/sw.js', 'utf8')}`;
    this.emitFile({ type: 'asset', fileName: 'sw.js', source });
  },
};

export default defineConfig({ plugins: [react(), tailwindcss(), offline] });
