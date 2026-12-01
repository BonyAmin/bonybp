# rebelmouse content tree

`rebelmouse/` is the only VCS-managed content subtree. Files here are imported from a branch snapshot and applied to the live site. Files outside this folder are tooling and are never synchronized as content.

## What lives here

| Path | Entity family |
|---|---|
| [`layouts/`](layouts/AGENTS.md) | XML layout entities. Each `.xml` file below a type folder is one layout. |
| [`client_backends/`](client_backends/AGENTS.md) | JavaScript HTTP endpoint entities. Each `METHOD` folder is one endpoint. |
| [`feeds/`](feeds/AGENTS.md) | GraphQL and JavaScript feed entities. Each feed folder is one feed. |
| `rm_settings.json` | Optional transformation-version metadata. Not an entity. |

There is no other recognized entity path. Unknown files below `rebelmouse/` produce warnings and are not imported as entities.

## Snapshot semantics

A complete branch snapshot is authoritative:

- A recognized entity absent from the repository is treated as deleted on import.
- Do not delete an entity file unless the user wants that entity removed.
- Do not rename or move a file to "move" an entity. Rename creates a new entity.
- Keep family folders and their scaffolding even when the site has no entities of that family.

## Scaffolding inside this subtree

Every structural folder below `rebelmouse/` contains a `.gitkeep` and an `AGENTS.md`. They are regular files. The importer sees them as unrecognized paths, emits only warnings, and never creates or deletes entities for them. Keep them in place: they preserve the folder structure and the instructions.

Nested folders inside a layout type folder are organizational only. They are not entity identity.

## Skills for layout work

`.agents/skills/` ships the reusable skill instructions. For layout work, start with [`.agents/skills/rebelmouse-layout-authoring/SKILL.md`](../.agents/skills/rebelmouse-layout-authoring/SKILL.md). The layout-related sibling skills are `rebelmouse-skeleton-expressions`, `rebelmouse-skeleton-data`, `rebelmouse-post-fields`, `rebelmouse-post-rendering`, `rebelmouse-component-authoring`, `rebelmouse-visual-design`, `rebelmouse-asset-selection`, `rebelmouse-posts-element`, `rebelmouse-frontend-runtime` and `rebelmouse-ad-optimization` when the user asks about ads. To push edited layouts to a branch draft and preview them before committing, use [`.agents/skills/rebelmouse-draft-preview/SKILL.md`](../.agents/skills/rebelmouse-draft-preview/SKILL.md).

## Shared rules

- Paths are entity identity. Use reversible names: `A-Z`, `a-z`, `0-9`, `.`, `_` and `-` directly; percent-encode other bytes as `%XX`; use `/` only as the folder separator.
- Names may not be empty, `.` or `..`, may not contain control bytes, and may not exceed 255 bytes per component or 1024 bytes for the full path.
- Per-file limit is 8 MiB, with a 4 MiB limit for canonical JSON, settings and schema documents. A layout XML file may be up to 8 MiB. An archive may contain at most 10,000 total ZIP entries, including the structural scaffolding and shipped skill files, and 64 MiB of expanded content.
- Editable files must not contain runtime or derived fields such as `_id`, `siteID`, `lastModification`, `error`, `compiledSource`, `authors`, counters or timestamps.

The root document has the full repository rules and the pre-commit checklist: [../AGENTS.md](../AGENTS.md).

## Family guides

- Layouts: [layouts/AGENTS.md](layouts/AGENTS.md)
- Client backends: [client_backends/AGENTS.md](client_backends/AGENTS.md)
- Feeds: [feeds/AGENTS.md](feeds/AGENTS.md)
