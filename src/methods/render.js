
/**
 * Factory for the helper/template renderer. Receives its dependencies through
 * the dependency object - this module performs no imports.
 *
 * @param {object} deps
 * @param {Function} deps._renderHolder - Simple-template renderer (string helpers)
 * @param {Function} deps.missingHelper - Error-string builder for unavailable helpers
 * @returns {Function} The render function
 */
function renderFactory ({ _renderHolder, missingHelper }) {



/**
 * Renders a helper or template with the provided data and context.
 *
 * @param {any} theData - The data to process.
 * @param {string} name - The name of the helper or template to render.
 * @param {object} helpers - Dictionary of available helpers.
 * @param {any} original - The full original data context.
 * @param {object} dependencies - injected dependencies.
 * @param {...any} args - Additional arguments.
 * 
 * @returns {any} The result of the rendering process, or an error string if the helper is not available.
 */
function render ( theData, name, helpers, original, dependencies, ...args ) {
        // Only an omitted argument falls back to the current data. Any passed value is used,
        // including '', 0, false, null and undefined (e.g. a missing property)
        const useHelper = ( targetName, ...target ) => render ( target.length ? target[0] : theData, targetName, helpers, original, dependencies, ...args )
        if ( !helpers[name] )   return missingHelper ( name )

        const isRenderFunction = typeof helpers[name] === 'function';
        if ( isRenderFunction )   return helpers[name] ({ data: theData, dependencies, full: original, useHelper }, ...args )

        // String helpers are mini templates. Wrap primitives, so the template can address them as {{ text }}.
        const dataForHolder = ( typeof theData === 'object'  &&  theData !== null )  ?  theData  :  { text: theData }
        return _renderHolder ( helpers[name], dataForHolder )
    } // render func.


return render
} // renderFactory func.

export default renderFactory
