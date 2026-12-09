/// <reference types="vitest/config" />
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { defineConfig, type Plugin, type ResolvedConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const api = process.env.EPICADEMIE_API ?? 'http://localhost:3000';

/**
 * Version des images (horodatage du build) : ajoutée aux adresses des images, elle force les
 * navigateurs à recharger une image modifiée (même nom de fichier) dès la mise à jour.
 */
const assetVersion = process.env.VITEST ? 'test' : Date.now().toString(36);

const page = (file: string) => fileURLToPath(new URL(file, import.meta.url));

/** En développement comme en production (serveur), `/admin` et ses sous-adresses servent admin.html. */
const adminPage: Plugin = {
  name: 'page-admin',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (/^\/admin(\/|\?|$)/.test(req.url ?? '')) req.url = '/admin.html';
      next();
    });
  },
};

/** `/rejoindre` (page légère des invités du Quiz TV) : rejoindre.html, en développement comme en production. */
const joinPage: Plugin = {
  name: 'page-rejoindre',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (/^\/rejoindre(\/|\?|$)/.test(req.url ?? '')) req.url = '/rejoindre.html';
      next();
    });
  },
};

/**
 * Versions compressées (`.br` et `.gz`) des fichiers texte du build : le serveur les envoie telles quelles
 * (`preCompressed`), sans compresser à chaque requête ni dépendre d'un proxy (le contenu pèse plusieurs Mo).
 */
const TEXT_FILE = /\.(js|css|html|svg|json)$/;
const precompress = (): Plugin => {
  let config: ResolvedConfig;
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? walk(path) : [path];
    });
  return {
    name: 'precompress',
    apply: 'build',
    configResolved: (resolved) => void (config = resolved),
    closeBundle() {
      for (const file of walk(join(config.root, config.build.outDir)).filter((f) => TEXT_FILE.test(f))) {
        const body = readFileSync(file);
        if (body.length < 1024) continue;
        writeFileSync(`${file}.gz`, gzipSync(body, { level: 9 }));
        writeFileSync(
          `${file}.br`,
          brotliCompressSync(body, {
            params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: body.length },
          }),
        );
      }
    },
  };
};

/**
 * Contenu pédagogique : le web prend la version à la demande (une matière par morceau de code, ADR 0062).
 * Les tests gardent le catalogue complet et synchrone.
 */
const lazyContent = {
  find: /^@epicademie\/content$/,
  replacement: fileURLToPath(new URL('../../packages/content/src/index.web.ts', import.meta.url)),
};

export default defineConfig({
  plugins: [react(), tailwindcss(), adminPage, joinPage, precompress()],
  resolve: { alias: process.env.VITEST ? [] : [lazyContent] },
  build: {
    rolldownOptions: {
      input: { index: page('./index.html'), admin: page('./admin.html'), rejoindre: page('./rejoindre.html') },
    },
  },
  define: { __ASSET_VERSION__: JSON.stringify(assetVersion) },
  server: {
    port: 5173,
    proxy: {
      '/api': api,
      '/socket.io': { target: api, ws: true },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
});
