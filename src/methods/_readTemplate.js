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
function _readTemplateFactory ({ settings, _chopTemplate, restoreTags }) {



/**
 * Normalizes field data by returning null for falsy values.
 * 
 * @param {any} field - Field value to normalize
 * @returns {any|null} Returns the field if truthy, null otherwise
 */
function readData ( field ) {
    return   field ? field : null
} // readData func.



/**
 * Gives a render function from build() the shape of a helper. Helpers are
 * called with one object ({ data, dependencies, ... }), a render function
 * with a command first. Other helpers pass through unchanged.
 * A value that is not an object is wrapped as { text: value }, like for string
 * helpers - a render function would read a string as a debug instruction.
 *
 * @param {any} helper - Helper function, string template or render function
 * @returns {any} The helper, with render functions wrapped
 */
function asHelper ( helper ) {
    if ( typeof helper !== 'function'  ||  helper.__isMorphTemplate !== true )   return helper
    return ({ data, dependencies }) => {
            const input = ( typeof data === 'object'  &&  data !== null )  ?  data  :  { text: data }
            return helper ( 'render', input, dependencies )
        }
} // asHelper func.



/**
 * Parses and validates a template description object.
 * 
 * Extracts placeholders, validates helpers, and prepares template for building.
 * 
 * @param {object} tpl - Template description object
 * @param {string} tpl.template - Template string with placeholders
 * @param {object} [tpl.helpers={}] - Optional helper functions
 * @param {object} [tpl.handshake] - Optional example data
 *
 * @returns {object} Template parsing result containing:
 *   - hasError: Error message or null
 *   - placeholders: Array of placeholder objects
 *   - chop: Array of template parts
 *   - helpers: Helper functions object
 *   - handshake: Example data object
 *   - snippets: Object mapping snippet names to placeholders
 */
function _readTemplate ( tpl ) {
    const
             { template, helpers={}, handshake } = tpl
            ,{ TG_PRX, TG_SFX, TG_SIZE_P, TG_SIZE_S } = settings
            , placeholders = []
            , snippets = {}
            ;

    // Remove html comments from the template. Whitespace stays as written:
    // collapsing it would corrupt <pre>, <textarea> and non-HTML templates
    const Thetemplate = (typeof template === 'string')  ? template.replace(/<!--[\s\S]*?-->/g, '')
                                                        : template

    let hasError = null;
    const chop = _chopTemplate (settings)( Thetemplate );

    // Removed in v4 - fail loudly, so a template that relied on it doesn't render unescaped
    if ( 'escape' in tpl )   hasError = `Error: Template option "escape" was removed in v4. Add the escapeHtml helper to the placeholders that need it.`
    else if ( typeof chop  === 'string' )   hasError = chop
    else {
              chop.forEach ( (item,i) => {
                              const 
                                      // Placeholder contains: Opening tag(TG_PRX), dataName, delimiter(:), list of operations, placeholder's name, closing tag(TG_SFX)
                                        finding = RegExp ( TG_PRX + '\\s*(.*?)\\s*(?::\\s*(.*?)\\s*)?(?::\\s*(.*?)\\s*)?' + TG_SFX, 'g' )
                                      , isPlaceholder = item.includes( TG_PRX )
                                      ;
                                      
                              if ( isPlaceholder ) {
                                              const x = finding.exec ( item )
                                              if ( !x ) return
                                              let holder = {
                                                                index: i
                                                              , data   : readData    ( x[1] )
                                                              , action : x[2] ? x[2].split(',').map ( x => x.trim()) : null
                                                              , name   : x[3] ? x[3].trim() : null
                                                      }
                                              placeholders.push ( holder )
                                              snippets[placeholders.length-1] = holder
                                              if ( holder.name )   snippets[holder.name] = holder
                                      } // if isPlaceholder
                      }) // forEach chop

              // Restore placeholder tags neutralized by a 'curry' render. They come
              // back as plain text - the scan above is already done, so they can
              // never be read as placeholders again.
              for ( let i = 0; i < chop.length; i++ )   chop[i] = restoreTags ( chop[i] )
      } // else error

    return {
              hasError
            , placeholders
            , chop
            , helpers : Object.fromEntries ( Object.entries ( helpers ).map ( ([ k, h ]) => [ k, asHelper ( h ) ] ))
            , handshake
            , snippets
            }
    } // _readTemplate func.


return _readTemplate
} // _readTemplateFactory func.

export default _readTemplateFactory
