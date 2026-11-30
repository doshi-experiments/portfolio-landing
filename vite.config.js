import {readFileSync} from 'node:fs';
import {defineConfig} from 'vite';
import tailwindcss from '@tailwindcss/vite';
import {prepaint} from '@doshi-experiments/design-system/vite';

const fonts = new URL('./node_modules/@doshi-experiments/design-system/dist/fonts/', import.meta.url);

// Six live pages. Everything frozen (the archives under versions/, the generated 2025 copies,
// the household media, the felt tiles and the favicon) sits in public/ and is copied byte for
// byte. prepaint() inlines the shared appearance script right after <meta charset>, before any
// stylesheet, so the saved Light or Dark is on the root at first paint.
const pages = ['index.html', 'shipment/index.html', 'genai/index.html', 'healthcare/index.html', 'household/index.html', 'versions/index.html'];

// Preload the Latin Host Grotesk the release ships, as the pages did before they had a bundler,
// so the first paint of every page sets its type in the real face.
const preloadFont = {
  name: 'preload-host-grotesk',
  enforce: 'post',
  transformIndexHtml(html, {bundle}) {
    const font = bundle && Object.keys(bundle).find(name => /host-grotesk-latin-[\w-]+\.woff2$/.test(name) && !name.includes('latin-ext'));
    if (!font) return html;
    return html.replace('</title>', `</title>\n<link rel="preload" href="/${font}" as="font" type="font/woff2" crossorigin>`);
  },
};

export default defineConfig({
  build: {rollupOptions: {input: Object.fromEntries(pages.map(page => [page.replace(/\/?index\.html$/, '') || 'home', page]))}},
  plugins: [tailwindcss(), prepaint(), preloadFont, {
    name: 'font-licence',
    generateBundle() {
      for (const name of ['host-grotesk-OFL.txt', 'host-grotesk-source.txt']) this.emitFile({type: 'asset', fileName: `fonts/${name}`, source: readFileSync(new URL(name, fonts))});
    },
  }],
});
