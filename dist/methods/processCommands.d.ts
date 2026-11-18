/**
 * Factory for the template command handlers ('debug', 'set', 'snippets').
 * Receives its dependencies through the dependency object - this module
 * performs no imports.
 *
 * @param {object} deps
 * @returns {{ handleDebug: Function, handleSet: Function, handleSnippets: Function }}
 */
declare function processCommandsFactory(): {
    handleDebug: Function;
    handleSet: Function;
    handleSnippets: Function;
};
export default processCommandsFactory;
