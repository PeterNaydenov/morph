/**
 * Factory for the template reader. Receives its dependencies through the
 * dependency object - this module performs no imports.
 *
 * @param {object} deps
 * @param {object} deps.settings - Template delimiters
 * @param {Function} deps._chopTemplate - Template chopping function
 * @param {Function} deps.restoreTags - Restores neutralized placeholder tags
 * @returns {Function} The _readTemplate function
 */
declare function _readTemplateFactory({ settings, _chopTemplate, restoreTags }: {
    settings: object;
    _chopTemplate: Function;
    restoreTags: Function;
}): Function;
export default _readTemplateFactory;
