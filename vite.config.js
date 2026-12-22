import { viteSingleFile } from 'vite-plugin-singlefile';
// Everything (code, map, fonts) ends up in one dist/index.html that can be hosted anywhere.
export default { base: './', plugins: [viteSingleFile()], build: { target: 'es2022', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 5000 } };
