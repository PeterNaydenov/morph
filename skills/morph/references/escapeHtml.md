# HTML escaping

Morph renders strings to text — it does not parse, sanitise, or
otherwise interpret the values it places into the output. **User-supplied
data lands verbatim in the output unless you escape it.** This is
the single biggest source of bugs and security issues when shipping a
template that touches user input.

The engine has no built-in helpers. Escaping is done by one optional
helper, `escapeHtml`, that you add to the template and put on each
placeholder that needs it.

## 1. Add the `escapeHtml` helper

ESM — a named export, not a property of the default `morph` object (so
bundlers drop it when you don't import it):

```js
import morph, { escapeHtml } from '@peter.naydenov/morph';

const fn = morph.build({
  template: '<p>{{ comment : escapeHtml }}</p>',
  helpers: { escapeHtml },
});
fn('render', { comment: '<script>steal()</script>' });
// '<p>&lt;script&gt;steal()&lt;/script&gt;</p>'
```

CommonJS and UMD — a property of the morph object:

```js
const morph = require('@peter.naydenov/morph');
const fn = morph.build({ template: '{{ x : escapeHtml }}', helpers: { escapeHtml: morph.escapeHtml } });
// UMD: window.morph.escapeHtml
```

What it does:

- Escapes `& < > " '`.
- On an object it escapes `data.text`.
- `null` and `undefined` become `''`.

It is registered like any other helper, so the name is yours:
`helpers: { esc: escapeHtml }` → `{{ comment : esc }}`.

## 2. Use it in an action chain

Actions run from **right to left**, so put `escapeHtml` to the right of
helpers that produce markup:

```js
'{{ items : li, escapeHtml }}'  // ['<a>'] -> '<li>&lt;a&gt;</li>'
'{{ items : escapeHtml, li }}'  // wrong - renders with 'li' first, then escapes the <li> tags too
```

## 3. Escape inside a helper

When a function helper interpolates a user value into its return, escape
at the interpolation point with `useHelper`. This works only if
`escapeHtml` is registered in the template's `helpers`:

```js
helpers: {
  escapeHtml,
  comment: ({ data, useHelper }) =>
    `<div class="comment">${useHelper('escapeHtml', data.text)}</div>`,
}
```

Without the registration, `useHelper('escapeHtml', …)` returns
`( Error: Helper 'escapeHtml' is not available )`.

### String helpers can't escape

Placeholders inside a **string** helper are filled with data only; their
actions don't run. With `li: '<li>{{ name : escapeHtml }}</li>'` the
placeholder is left unrendered in the output. Use a function helper
instead:

```js
li: ({ data, useHelper }) => `<li>${useHelper('escapeHtml', data.name)}</li>`
```

Helper output is trusted — the engine does not re-escape what a helper
returns. If your helper composes untrusted values, escape them at
composition time.

## The security boundary

```
+-----------------+   placeholder with escapeHtml  +-----------------+
| untrusted input | ----------------------------> |  output (HTML)  |
+-----------------+   escaped                      +-----------------+

+-----------------+   placeholder without it       +-----------------+
| any value       | ----------------------------> |  output (HTML)  |
+-----------------+   written as is                +-----------------+
```

- **Placeholders with `escapeHtml`**: escaped.
- **Everything else** — data-only placeholders and helper output — is
  written as is. That is also how you output trusted HTML: leave
  `escapeHtml` off.

## Removed in v4

- The `escape: true` template option. It escaped only placeholders
  without actions, so it promised more safety than it gave. Passing an
  `escape` property at all (`true` or `false`) makes `build` fail: the
  render function returns `Error: Template option "escape" was removed in
  v4. Add the escapeHtml helper to the placeholders that need it.`
  (`build(tpl, true)` returns `[false, fn]`).
- The `raw` action. It only opted out of `escape: true`. `{{ x : raw }}`
  now renders `( Error: Helper 'raw' is not available )`. Remove it.
- The built-in `escape` helper. Import `escapeHtml` and register it.

The `fn('debug', 'raw')` instruction is unrelated and still works.

## `curry` is injection-safe

Data rendered through `fn('curry', data)` can not add new placeholders to
the curried template; `{{ }}` in data values renders as literal text.
This is separate from HTML escaping.

## Demo data is safe by default

`fn('render', 'demo')` renders with the **handshake** — your own data.
Treat the handshake as code, not as user input. If the handshake
contains HTML, the output will contain that HTML.

## Common mistakes

| Symptom | Likely cause |
| --- | --- |
| User-provided `<script>` reaches the DOM | The placeholder has no `escapeHtml` |
| `( Error: Helper 'escapeHtml' is not available )` | `escapeHtml` is not built in; import it and add it to `helpers` |
| `<li>` tags show up as `&lt;li&gt;` | `escapeHtml` is to the left of the markup helper; move it right: `{{ items : li, escapeHtml }}` |
| `{{ name : escapeHtml }}` left in the output | It is inside a string helper; use a function helper with `useHelper('escapeHtml', …)` |
| Output shows `&amp;lt;` | Escaped twice — the value was already escaped |
| `build` returns `Error: Template option "escape" was removed in v4...` | The description still has `escape: true` (or `false`); remove it |
| `( Error: Helper 'raw' is not available )` | `raw` was removed in v4; drop it from the chain |

## Quick checklist for a template that touches user data

1. Import `escapeHtml` and add it to `helpers`.
2. Add `: escapeHtml` to every placeholder that renders user data, to
   the right of any markup helper.
3. For each function helper that interpolates a user value, escape at
   that point with `useHelper('escapeHtml', val)`.
4. Test with a malicious value (e.g. `<img src=x onerror=alert(1)>`) and
   confirm the output is escaped, not parsed.
5. Re-test after every `set` that changes `helpers`.
