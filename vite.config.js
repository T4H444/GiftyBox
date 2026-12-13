import { defineConfig } from 'vite';

export default defineConfig({
  // Chemins relatifs : le site marche à la racine du domaine
  // (https://giftybox.store/) et dans un sous-dossier GitHub Pages
  // (https://t4h444.github.io/GiftyBox/) sans rien changer.
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
});
