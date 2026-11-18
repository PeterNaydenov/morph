/**
 * Entry for the CommonJS and UMD builds. Those formats expose one object
 * (`require(...)`, `window.morph`), so a named export would turn the default
 * into `.default`. Here `escapeHtml` rides on the morph object instead.
 * ESM users import from main.js and get `escapeHtml` as a named export.
 */
import morph, { escapeHtml } from './main.js'

export default { ...morph, escapeHtml }
