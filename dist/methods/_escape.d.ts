/**
 * Factory for the escape utilities. Receives the engine settings (placeholder
 * delimiters) through the dependency object - this module performs no imports.
 *
 * @param {object} deps
 * @param {object} deps.settings - Template delimiters ({@link module:settings})
 * @returns {{ neutralizeTags: Function, restoreTags: Function }}
 */
declare function _escapeFactory({ settings }: {
    settings: object;
}): {
    neutralizeTags: Function;
    restoreTags: Function;
};
/**
 * Helper 'escapeHtml'. Not built in - add it to the template helpers to use it:
 * `import morph, { escapeHtml } from '@peter.naydenov/morph'`.
 * Escapes the data (or its 'text' property) for safe use inside HTML.
 *
 * @param {object} args - Standard helper arguments
 * @param {any} args.data - Value to escape. null and undefined become ''.
 * @returns {string} Escaped string
 */
declare function escapeHtml({ data }: {
    data: any;
}): string;
export { escapeHtml };
export default _escapeFactory;
