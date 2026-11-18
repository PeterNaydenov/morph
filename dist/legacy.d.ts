/**
 * Entry for the CommonJS and UMD builds. Those formats expose one object
 * (`require(...)`, `window.morph`), so a named export would turn the default
 * into `.default`. Here `escapeHtml` rides on the morph object instead.
 * ESM users import from main.js and get `escapeHtml` as a named export.
 */
import { escapeHtml } from './main.js';
declare const _default: {
    build: Function;
    get: (location: string | string[]) => import("./main.js").RenderFn | import("./main.js").MorphErrorFn;
    add: (location: string | string[], tplfn: import("./main.js").Template | import("./main.js").RenderFn | null, ...args: any[]) => void;
    list: (storageNames?: string[]) => string[];
    clear: () => void;
    remove: (location: string | string[]) => void | string;
    escapeHtml: typeof escapeHtml;
};
export default _default;
