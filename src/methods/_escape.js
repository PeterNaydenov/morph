const
      ESCAPE_MAP = {
                      '&'  : '&amp;'
                    , '<'  : '&lt;'
                    , '>'  : '&gt;'
                    , '"'  : '&quot;'
                    , "'"  : '&#39;'
            }
    // Inert stand-ins for placeholder tags. Values written during a 'curry' render
    // carry these instead of real tags, so data can not introduce new placeholders.
    , NEUTRAL_PRX = '\u0000{'
    , NEUTRAL_SFX = '\u0000}'
    ;

/**
 * Factory for the escape utilities. Receives the engine settings (placeholder
 * delimiters) through the dependency object - this module performs no imports.
 *
 * @param {object} deps
 * @param {object} deps.settings - Template delimiters ({@link module:settings})
 * @returns {{ neutralizeTags: Function, restoreTags: Function }}
 */
function _escapeFactory ({ settings }) {



/**
 * Replaces placeholder tags inside a rendered value with inert stand-ins.
 * Used during a 'curry' render to stop data from injecting placeholders.
 *
 * @param {any} value - Rendered value
 * @returns {string} Value with neutralized placeholder tags
 */
function neutralizeTags ( value ) {
    const { TG_PRX, TG_SFX } = settings
    return String ( value ).split ( TG_PRX ).join ( NEUTRAL_PRX ).split ( TG_SFX ).join ( NEUTRAL_SFX )
} // neutralizeTags func.



/**
 * Restores neutralized placeholder tags as literal text.
 * Runs on template parts after parsing, so the restored tags are never
 * read as placeholders again - they render as plain '{{' and '}}'.
 *
 * @param {any} part - Template part
 * @returns {any} Part with the literal tags back in place
 */
function restoreTags ( part ) {
    if ( typeof part !== 'string' )   return part
    const { TG_PRX, TG_SFX } = settings
    return part.split ( NEUTRAL_PRX ).join ( TG_PRX ).split ( NEUTRAL_SFX ).join ( TG_SFX )
} // restoreTags func.


return { neutralizeTags, restoreTags }
} // _escapeFactory func.



/**
 * Escapes HTML special characters: & < > " '
 *
 * @param {any} value - Value to escape. Non-strings are converted first.
 * @returns {string} Escaped string
 */
function escapeText ( value ) {
    return String ( value ).replace ( /[&<>"']/g, ch => ESCAPE_MAP[ch] )
} // escapeText func.



/**
 * Helper 'escapeHtml'. Not built in - add it to the template helpers to use it:
 * `import morph, { escapeHtml } from '@peter.naydenov/morph'`.
 * Escapes the data (or its 'text' property) for safe use inside HTML.
 *
 * @param {object} args - Standard helper arguments
 * @param {any} args.data - Value to escape. null and undefined become ''.
 * @returns {string} Escaped string
 */
function escapeHtml ({ data }) {
    if ( data == null )   return ''
    const value = ( typeof data === 'object'  &&  'text' in data )  ?  data.text  :  data
    return escapeText ( value )
} // escapeHtml func.



export { escapeHtml }
export default _escapeFactory
