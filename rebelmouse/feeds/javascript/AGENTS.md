# JavaScript feeds

A JavaScript feed runs a synchronous JavaScript program over selected site content and returns a string response.

## Path and identity

A feed lives at `rebelmouse/feeds/javascript/<name>/`. The folder name `<name>` is the feed identity.

Both files are required:

| File | Rule |
|---|---|
| `script.js` | A standalone, synchronous JavaScript program. |
| `settings.json` | A JSON object with the content type, content selection and optional credentials. |

## script.js

The script is a standalone, synchronous program:

- Do not use `import` or `require`.
- Do not use async code.
- The last statement must evaluate to a string. That string is the feed body. Non-string output fails.
- The run limit is 5 seconds and 256 MB of memory.
- Do not perform filesystem or network side effects.

Read-only scope values are `luxon`, `parseHTML`, `wrapInCData`, `cleanAttribute`, `getRenderedAssembler`, `replaceAssembler`, `postsFilter`, `request`, `sectionsMap`, `site` and `posts`. Treat all scope values as read-only copies; changing them has no effect.

## settings.json

`settings.json` must be a JSON object with:

| Field | Rule |
|---|---|
| `contentType` | Required non-empty string used as the HTTP content type, for example `application/rss+xml`, `text/xml`, `application/json` or `text/plain`. |
| `contentSource` | Required JSON object describing the post selection. It must never be a string, array or `null`. `{}` is valid. |
| `allowOverride` | Optional boolean. Set it explicitly. When `true`, request query and body may override the `contentSource` filters; when `false`, they are ignored. |
| `filterHook` | Optional string containing a synchronous JavaScript program. |
| `username` | Optional string or `null`. |
| `password` | Optional string or `null`. |

Allowed `contentSource` keys mirror the public posts API:

| Key | Type | Rule |
|---|---|---|
| `limit` | integer | 1-100 |
| `offset` | integer | >= 0 |
| `date_to` | string | |
| `date_from` | string | |
| `phrase` | string | |
| `exclude_private` | boolean | |
| `include_sections` | array of integer or string | |
| `exclude_sections` | array of integer or string | |
| `require_sections` | array of integer or string | |
| `order_by` | string | |
| `include_tags` | array of string | |
| `order_by_period_in_days` | integer | >= 1 |
| `shortcodes_mode` | string | |

A `filterHook` receives `{ sectionsMap, request: { body, query }, site, postsFilter }`. Its last expression must be an object, which becomes the adjusted filter. It has only the `luxon` helper.

Do not include runtime fields such as `code`, `name`, `error`, `lastModification`, `siteID` or `_id`.

## Complete minimal example

`rebelmouse/feeds/javascript/site-posts/settings.json`:

```json
{
  "contentType": "application/rss+xml",
  "contentSource": { "limit": 20 },
  "allowOverride": true,
  "username": null,
  "password": null
}
```

`rebelmouse/feeds/javascript/site-posts/script.js`:

```js
const items = posts.map(function (post) {
  return `<item><title>${cleanAttribute(post.title)}</title><link>${post.post_url}</link></item>`;
}).join('');
`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${cleanAttribute(site.title)}</title>${items}</channel></rss>`;
```

The final template literal is the feed body. Adapt the markup to the user's format; keep the last statement a string.

Feed overview and parent: [../AGENTS.md](../AGENTS.md). Content tree: [../../AGENTS.md](../../AGENTS.md). Repository rules: [../../../AGENTS.md](../../../AGENTS.md).
