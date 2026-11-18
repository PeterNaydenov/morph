# Migration Guides


## 3.x.x -> 4.x.x
There are no built-in helpers anymore. The `escape` helper became an optional named export `escapeHtml`. Import it and add it to the template helpers. The template option `escape: true` and the action `raw` are removed - escaping is explicit, per placeholder.

```js
// Built-in helper 'escape'
// Before
const fn = morph.build ({ template: `<p>{{ comment : escape }}</p>` })
// After 4.x.x
import morph, { escapeHtml } from '@peter.naydenov/morph'
const fn = morph.build ({
                  template: `<p>{{ comment : escapeHtml }}</p>`
                , helpers : { escapeHtml }
            })
// Any name works: helpers: { esc: escapeHtml } -> {{ comment : esc }}


// Inside helpers
// Before
useHelper ( 'escape', data.name )
// After 4.x.x - 'escapeHtml' must be in the template helpers
useHelper ( 'escapeHtml', data.name )


// Template option 'escape: true'
// Before
const fn = morph.build ({
                  template: `<p>{{ name }}</p><div>{{ bio }}</div>`
                , escape  : true
            })
// After 4.x.x - add escapeHtml to every placeholder that renders user data
const fn = morph.build ({
                  template: `<p>{{ name : escapeHtml }}</p><div>{{ bio : escapeHtml }}</div>`
                , helpers : { escapeHtml }
            })
// An 'escape' property (true or false) left in the description makes 'build' fail with:
// Error: Template option "escape" was removed in v4. Add the escapeHtml helper to the placeholders that need it.


// Action 'raw'
// Before
`{{ trustedHtml : raw }}`
// After 4.x.x - just remove it
`{{ trustedHtml }}`


// CommonJS and UMD
// Before
const morph = require ( '@peter.naydenov/morph' )   // 'escape' was built in
// After 4.x.x
const morph = require ( '@peter.naydenov/morph' )
const fn = morph.build ({ template: `{{ x : escapeHtml }}`, helpers: { escapeHtml: morph.escapeHtml } })
// UMD: window.morph.escapeHtml
```

`escapeHtml` must stay to the right of helpers that add markup - actions run from right to left: `{{ items : li, escapeHtml }}`.

Two more changes in 4.0.0:
- Templates keep their whitespace as written. Runs of whitespace are no longer collapsed. Output compared as an exact string may change.
- `useHelper ( name, value )` uses any value you pass, including `''`, `0`, `false`, `null` and `undefined`. Only an omitted value falls back to the caller's data.



## 2.x.x -> 3.x.x
The `render` function now takes a command as its first argument. Available commands are: `render`, `debug`, and `snippets`. Other arguments have no changes. Just shifted right. The second argument becomes the data, the third is dependencies, and the fourth is a list of post-processing functions.

In version 3.x.x(second argument), the data can be a string, as in version 2.x.x(first argument). The term "command" is no longer used for this argument; instead, it is called "instructions". Available instructions include: `raw`, `demo`, `handshake`, and `placeholders`.

```js
// To render the template with internal 'handshake' data
// Before
myTemplate ( 'demo' )
// After 3.x.x
myTemplate ( 'render', 'demo' )


// To show list of placeholders
// Before
myTemplate ( 'placeholders' )
// After 3.x.x
myTemplate ( 'debug', 'placeholders' )


// To see the handshake data
// Before
myTemplate ( 'handshake' )
// After 3.x.x
myTemplate ( 'debug', 'handshake' )


// Functions that don't relay on external data and are called without arguments have no changes
// Before
myTemplate ()
// After 3.x.x
myTemplate ()
// command 'render' is by default
```

That's it!



## 1.x.x -> 2.x.x
Modification of data is available only for current placeholder. If you need to remember changes in data, use the new memory action - '^something' where '^' is for memory and 'something' is the name. Memory will make a snapshot of the current data and will be available in helper functions. If you need to provide changes to all placeholders, use overwrite action. It's a snapshot that will be remember as a main data and will be available for all placeholders.

Arguments for helper functions are chaged. Because we want to have many arguments and we don't want to think about their order, we make an object with named arguments. Available arguments are: data, dependencies, memory. 

```js
// Before
const template = {
    template : `Hello from {{ @all : name }}. I'm {{ age }} years old {{ job }}`
    , helpers  : {
            name: ( data ) => data.name // Change in arguments of helper functions!
        }
    , handshake: {
              name: 'Peter'
            , age: 40
            , job: 'developer'
        }
}

// After
const template = {
    template : `Hello from {{ @all : name }}. I'm {{ age }} years old {{ job }}`
    , helpers  : {
            name: ({ data, memory, dependencies }) => data.name // data is named argument
        }
    , handshake: {
                name: 'Peter'
              , age: 40
              , job: 'developer'
    }

```



## 0.x.x -> 1.x.x
Main change is how you address templates. Before template name and storage were separated arguments. Now they are a single argument where the first element is the template name and the second element is the storage name. Storage name is optional and defaults to 'default'.

```js
// Add template to default storage
// Before
morph.add ( 'myName', myTpl )
// After
morph.add ( ['myName'], myTpl )

// Add template to named storage
// Before
morph.add ( 'myName', myTpl, 'myStorage' )
// After
morph.add ( ['myName', 'myStorage'], myTpl )
```

Calling the render function has changed. The first argument again is the data, but then we have optional injection object and then comes post processing function.

```js
// My injection is new argument
// Before
morph.render ( myData, postProcess1, postProcess2, postProcess3 )
// After
morph.render ( myData, myInjection, postProcess1, postProcess2, postProcess3 )
```

List method is extended. Now you can pass more then one storage to scan for template names.

```js
// Before
let storage1Templates = morph.list ( 'storage1' )
let storage2Templates = morph.list ( 'storage2' )
let all = storage1Templates.concat ( storage2Templates )

// After
let all = morph.list ( ['storage1', 'storage2'] )
```

Library is prety well typed now so expect a smooth migration process.
