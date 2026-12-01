# Feeds

Feeds turn site content into a response such as RSS, XML or JSON. There are two feed families.

| Family | Path | Required files | Guide |
|---|---|---|---|
| GraphQL | `rebelmouse/feeds/graphql/<name>/` | `query.gql`, `settings.json` | [graphql/AGENTS.md](graphql/AGENTS.md) |
| JavaScript | `rebelmouse/feeds/javascript/<name>/` | `script.js`, `settings.json` | [javascript/AGENTS.md](javascript/AGENTS.md) |

The folder name `<name>` directly below the family folder is the feed identity.

## Shared rules

- Both required files must exist. A family folder with a missing file is not a valid feed.
- `settings.json` must be a JSON object.
- Do not add runtime fields such as `error`, `siteID`, `_id` or `lastModification`. They are not source files.
- A recognized feed absent from the repository is treated as deleted on import. Do not delete a feed folder unless the user wants the feed removed.
- Nested folders below a feed family folder are not part of a feed path. Keep each feed directly below its family folder.

## What each family does

- A GraphQL feed runs a saved GraphQL query; `settings.json` carries credentials and additional feed settings, while the request format selects the output.
- A JavaScript feed runs a synchronous JavaScript program and uses `settings.json` to select content and set the response content type.

Choose the family the user already uses. Do not convert a feed from one family to the other unless the user asks.

Parent: [../AGENTS.md](../AGENTS.md). Repository rules: [../../AGENTS.md](../../AGENTS.md).
