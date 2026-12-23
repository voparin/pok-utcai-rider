// One file per street, each a function ({ on }) => data; the fields are described in docs/utca-agent.md. Street files import nothing: what they need comes as arguments.
import { on } from '../grid.js';
const files = import.meta.glob(['./*.js', '!./index.js'], { eager: true });
export const STREETS = Object.keys(files).sort().map(k => ({ file: k, ...files[k].default({ on }) }));
export const all = k => STREETS.flatMap(s => s[k] || []);
