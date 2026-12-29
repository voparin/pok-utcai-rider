import { viteSingleFile } from 'vite-plugin-singlefile';
// Everything (code, map, fonts) ends up in one dist/index.html that can be hosted anywhere.
// The dev server does not watch the agents' worktrees or the outputs: a new worktree inside the folder reloaded the page in the middle of the photo comparison. `**/.claude/**` would also blind the servers that run inside a worktree, so the paths start at this folder.
const here = import.meta.dirname;
export default { base: './', server: { watch: { ignored: [`${here}/.claude/**`, `${here}/tests/out/**`, `${here}/photos/**`, `${here}/dist/**`] } }, plugins: [viteSingleFile()], build: { target: 'es2022', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 5000 } };
