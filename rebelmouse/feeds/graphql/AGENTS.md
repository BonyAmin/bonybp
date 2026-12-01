# GraphQL feeds

A GraphQL feed runs a saved GraphQL query against site content and returns the result.

## Path and identity

A feed lives at `rebelmouse/feeds/graphql/<name>/`. The folder name `<name>` is the feed identity.

Both files are required:

| File | Rule |
|---|---|
| `query.gql` | A non-empty GraphQL query document used to fetch site content. |
| `settings.json` | A JSON object with feed settings. |

## settings.json

`settings.json` must be a JSON object. It may carry optional string or `null` `username` and `password` for Basic auth, plus any additional settings.

`settings.json` does not choose the output format; the feed request format does. It carries credentials and additional settings.

Do not add `name` or `query` to the settings. The folder name is the identity and `query.gql` is the query document. If a legacy `name` field is present, it must equal the folder name.

Do not include runtime fields such as `error`, `siteID` or `_id`.

A minimal settings file is `{}`. With credentials:

```json
{
  "username": "user",
  "password": "secret"
}
```

## Root fields

The query root exposes:

| Field | Arguments |
|---|---|
| `siteInfo` | optional `nameReplacer` |
| `findPostsBySearch` | required `filters`, optional `slice` |
| `findPostsBySection` | required `filters` with `section`, optional `slice` |
| `postsOnFrontpage` | optional `slice` |
| `postsBySearch` | deprecated; prefer `findPostsBySearch` |
| `postsBySection` | deprecated; prefer `findPostsBySection` |

`slice` is `{ offset, limit }`, and both are integers.

Post and site fields are selected with `postField`/`postFieldAsAttribute` and `siteField`/`siteFieldAsAttribute`. The enum names are derived from the site's configured field names upper-cased, for example `TITLE`, `POST_URL` or `NAME`. Use the enum values the site actually supports.

## Complete minimal example

`rebelmouse/feeds/graphql/site-posts/query.gql`:

```graphql
query {
  postsOnFrontpage(slice: { limit: 10 }) {
    postField(field: TITLE)
    postField(field: POST_URL)
  }
}
```

`rebelmouse/feeds/graphql/site-posts/settings.json`:

```json
{}
```

Use the query shape the site's GraphQL schema actually supports. The example is structurally valid; it is not a claim about a particular site's fields.

Feed overview and parent: [../AGENTS.md](../AGENTS.md). Content tree: [../../AGENTS.md](../../AGENTS.md). Repository rules: [../../../AGENTS.md](../../../AGENTS.md).
