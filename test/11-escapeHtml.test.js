import morph, { escapeHtml } from '../src/main.js'
import { describe, it, expect } from 'vitest'



describe ( 'morph: escapeHtml helper', () => {



    it ( 'Is a named export, not part of the morph object', () => {
                expect ( typeof escapeHtml ).toBe ( 'function' )
                expect ( 'escapeHtml' in morph ).toBe ( false )
        }) // it named export



    it ( 'Works once added to helpers', () => {
                const templateFn = morph.build ({
                                  template : `<p>{{ text : escapeHtml }}</p>`
                                , helpers  : { escapeHtml }
                        });
                const result = templateFn ( 'render', { text: `<script>steal()</script>` });
                expect ( result ).toBe ( '<p>&lt;script&gt;steal()&lt;/script&gt;</p>' )
        }) // it works once added



    it ( 'Is not built in', () => {
                const templateFn = morph.build ({ template: `{{ text : escape }}|{{ text : escapeHtml }}` });
                const result = templateFn ( 'render', { text: '<b>' });
                expect ( result ).toBe ( "( Error: Helper 'escape' is not available )|( Error: Helper 'escapeHtml' is not available )" )
        }) // it not built in



    it ( 'Can be added under any name', () => {
                const templateFn = morph.build ({
                                  template : `{{ text : esc }}`
                                , helpers  : { esc: escapeHtml }
                        });
                expect ( templateFn ( 'render', { text: '<b>' }) ).toBe ( '&lt;b&gt;' )
        }) // it any name



    it ( 'Escapes all five special characters', () => {
                expect ( escapeHtml ({ data: `& < > " '` }) ).toBe ( '&amp; &lt; &gt; &quot; &#39;' )
        }) // it five characters



    it ( 'Escapes "text" of an object; null and undefined become empty', () => {
                expect ( escapeHtml ({ data: { text: '<i>' } }) ).toBe ( '&lt;i&gt;' )
                expect ( escapeHtml ({ data: null }) ).toBe ( '' )
                expect ( escapeHtml ({ data: undefined }) ).toBe ( '' )
                expect ( escapeHtml ({ data: 0 }) ).toBe ( '0' )
        }) // it object and null



    it ( 'Goes right of a markup helper in an action chain', () => {
                // Actions run right to left: escapeHtml runs first, then 'li' adds the markup
                const templateFn = morph.build ({
                                  template : `<ul>{{ items : li, escapeHtml }}</ul>`
                                , helpers  : { escapeHtml, li: `<li>{{ text }}</li>` }
                        });
                const result = templateFn ( 'render', { items: [ '<a>', 'b&c' ]});
                expect ( result ).toBe ( '<ul><li>&lt;a&gt;</li><li>b&amp;c</li></ul>' )
        }) // it chain order



    it ( 'Helpers can escape on demand with useHelper', () => {
                const templateFn = morph.build ({
                                  template : `{{ user : card }}`
                                , helpers  : {
                                              escapeHtml
                                            , card : ({ data, useHelper }) => `Name: ${useHelper ( 'escapeHtml', data.name )}`
                                        }
                        });
                const result = templateFn ( 'render', { user: { name: '<img>' }});
                expect ( result ).toBe ( 'Name: &lt;img&gt;' )
        }) // it useHelper



    it ( 'Survives commands "set" and "curry"', () => {
                const templateFn = morph.build ({
                                  template : `{{ a : escapeHtml }} {{ b : escapeHtml }}`
                                , helpers  : { escapeHtml }
                        });
                expect ( templateFn ( 'curry', { a: 'A' })( 'render', { b: '<b>' }) ).toBe ( 'A &lt;b&gt;' )
                expect ( templateFn ( 'set', { handshake: { a: 'x' }})( 'render', { a: '<a>', b: 'B' }) ).toBe ( '&lt;a&gt; B' )
        }) // it set and curry



    it ( 'Template option "escape" was removed: build reports an error', () => {
                const templateFn = morph.build ({ template: `<p>{{ comment }}</p>`, escape: true });
                expect ( templateFn ( 'render', { comment: '<b>' }) ).toContain ( 'Template option "escape" was removed in v4' )

                const [ ok ] = morph.build ({ template: `{{ x }}`, escape: false }, true );
                expect ( ok ).toBe ( false )
        }) // it escape option removed



    it ( 'Action "raw" is no longer special', () => {
                const templateFn = morph.build ({ template: `{{ x : raw }}` });
                expect ( templateFn ( 'render', { x: '<i>' }) ).toBe ( "( Error: Helper 'raw' is not available )" )
        }) // it raw removed



    it ( 'Debug instruction "helpers" lists only declared helpers', () => {
                const templateFn = morph.build ({
                                  template : `{{ x : up }}`
                                , helpers  : { up: ({ data }) => data.toUpperCase () }
                        });
                expect ( templateFn ( 'debug', 'helpers' ) ).toBe ( 'up' )
        }) // it debug helpers



    it ( 'Data can not inject placeholders through command "curry"', () => {
                const templateFn = morph.build ({ template: `Hello {{ name }}, role: {{ role }}` });
                const curried = templateFn ( 'curry', { name: '{{ role }}' });   // user-controlled value
                const result = curried ( 'render', { role: 'admin' });
                // The injected tags render as literal text. The template's own placeholder still works.
                expect ( result ).toBe ( 'Hello {{ role }}, role: admin' )
        }) // it curry injection



    it ( 'CommonJS entry carries escapeHtml on the morph object', async () => {
                const legacy = ( await import ( '../src/legacy.js' )).default
                expect ( typeof legacy.build ).toBe ( 'function' )
                expect ( legacy.escapeHtml ).toBe ( escapeHtml )
        }) // it legacy entry


}) // describe
