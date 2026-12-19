import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync, statSync } from 'node:fs';

function findHtml(dir, files = []) {
    for (const name of readdirSync(dir)) {
        if (['node_modules', 'dist', 'public', '.git'].includes(name)) continue;
        const full = resolve(dir, name);
        if (statSync(full).isDirectory()) findHtml(full, files);
        else if (name.endsWith('.html')) files.push(full);
    }
    return files;
}

export default defineConfig({
    appType: 'mpa',
    build: {
        rolldownOptions: {
            input: findHtml(import.meta.dirname),
        },
    },
});