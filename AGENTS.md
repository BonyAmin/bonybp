# RebelMouse content repository

This working tree is the content of a RebelMouse site branch. You edit entity files, not application code. The platform imports the entity files from commits on a branch and applies them to the live site.

## What is content

| Location | Meaning |
|---|---|
| `rebelmouse/` | The VCS-managed content tree. Only this subtree is imported and synchronized. |
| `rebelmouse/layouts/` | XML layout entities. |
| `rebelmouse/client_backends/` | JavaScript HTTP endpoint entities. |
| `rebelmouse/feeds/` | GraphQL and JavaScript feed entities. |
| `rebelmouse/rm_settings.json` | Optional repository metadata. See below. |
| `.agents/`, `.claude/`, `.github/`, root `AGENTS.md` | Tooling and instructions. Not synchronized as content. |

Every content folder below `rebelmouse/` also contains a `.gitkeep` and an `AGENTS.md`. They keep the folder in version control and explain the folder. They are regular scaffolding files, not entities.

## Snapshot rules

A branch snapshot is authoritative. On import, a recognized entity that is absent from the repository is treated as deleted. Therefore:

- Do not delete an entity file unless the user wants that entity removed.
- Do not rename or move an entity file to "move" the entity. A rename creates a new entity and deletes the old one.
- Do not remove a whole family folder to clean up. Keep the folder and its scaffolding even when the site has no entities of that family.

Nested folders inside a layout type folder are organizational only. Moving a layout between nested folders does not change its identity, as long as the file base name and the optional path attribute remain consistent.

## Identity and paths

Paths are identity:

- A layout is identified by its file base name without `.xml`.
- A client backend is identified by `METHOD:name`, where `name` is the folder directly below `client_backends` and `METHOD` is the uppercase method folder.
- A GraphQL or JavaScript feed is identified by its folder name directly below the feed type folder.

Path names use `A-Z`, `a-z`, `0-9`, `.`, `_` and `-` directly. Other bytes are percent-encoded as `%XX`. `/` separates folders and is never part of a name. Names may not be empty, `.` or `..`, may not contain control bytes, and may not exceed 255 bytes per component or 1024 bytes for the full path.

## Limits

| Limit | Value |
|---|---|
| Per file | 8 MiB |
| Canonical JSON, settings or schema document | 4 MiB |
| Layout XML file | 8 MiB |
| Total ZIP entries per archive | 10,000 total ZIP entries, including the structural scaffolding and shipped skills |
| Expanded content | 64 MiB |

A document that exceeds its more specific limit fails even when it is below the general per-file limit.

## Do not add runtime fields

Editable files contain the source representation only. Do not add runtime or derived fields such as `_id`, `siteID`, `lastModification`, `error`, `compiledSource`, `authors`, counters or timestamps. The platform supplies those values. Adding them can be rejected or can pollute the saved definition.

## Optional repository metadata

`rebelmouse/rm_settings.json` is optional repository metadata that selects a transformation version. Its minimal shape is:

```json
{"version": 1}
```

Do not create or change this file unless the user explicitly asks. A missing file selects the current default transformation.

## Skills

`.agents/skills/` is the canonical skill directory and `.claude/skills` is a symlink to `../.agents/skills`, so Claude-compatible agents discover the same files. Skill files are reusable instructions for an agent, not content entities, and every file below `.agents/skills/` is shipped in every exported ZIP archive. Keep the directory in place.

For any layout work, start with [`.agents/skills/rebelmouse-layout-authoring/SKILL.md`](.agents/skills/rebelmouse-layout-authoring/SKILL.md).

| Skill | Use when |
|---|---|
| `rebelmouse-layout-authoring` | Creating or editing a layout file; the starting point for layout work. |
| `rebelmouse-draft-preview` | Pushing dirty layout edits to a branch draft and previewing them before commit. |
| `rebelmouse-skeleton-expressions` | Writing or checking Skeleton expressions, operators, pipes, fallbacks and conditions. |
| `rebelmouse-skeleton-data` | Loading, shaping, querying or iterating data and page context. |
| `rebelmouse-post-fields` | Reading any field from a fetched or page post mapping. |
| `rebelmouse-post-rendering` | Turning fetched posts into cards, lists, featured or listicle markup. |
| `rebelmouse-component-authoring` | Defining or editing a component and its `create_element` call sites. |
| `rebelmouse-visual-design` | Composing new pages, major sections or substantial visual and UX redesigns. |
| `rebelmouse-asset-selection` | Choosing or verifying imagery for layouts, components and pages. |
| `rebelmouse-posts-element` | Styling or explaining an existing Posts element and its rendered DOM. |
| `rebelmouse-frontend-runtime` | Authoring browser JavaScript in layout or component nodes. |
| `rebelmouse-ad-optimization` | Improving ad placement, spacing and density when the user asks about ads. |

## GitHub Actions

`.github/workflows/rm-vcs-signal.yml` is shipped tooling, not content: it signals `POST /public/git/v1/pulls` on pushes that change at least one non-Markdown file under `rebelmouse/` (manual dispatch is not path-filtered), captures the returned `pull_id`, then polls the repository-token status endpoint every 2 seconds with the same key, adding a cache-busting `__attempt` query parameter and receiving a `Cache-Control: no-store` status response, printing the observed `status` on every poll until the durable job reaches a terminal status. The workflow job succeeds only on `succeeded`; a `failed` job or a 15-minute timeout fails it. Transient status HTTP 5xx or network failures are retried until the deadline, while `401`, `403`, `404` and other 4xx responses fail immediately. The ZIP export injects the site host into the workflow's signal and status URLs, so only the repository secret `RM_VCS_REPOSITORY_KEY` is required. See [`.github/workflows/README.md`](.github/workflows/README.md) for prerequisites, behavior and diagnostics.

## Folder guide

| Document | Purpose |
|---|---|
| [rebelmouse/AGENTS.md](rebelmouse/AGENTS.md) | Content subtree overview and family links. |
| [rebelmouse/layouts/AGENTS.md](rebelmouse/layouts/AGENTS.md) | Layout XML contract, type table, path rules and examples. |
| [rebelmouse/layouts/posts/AGENTS.md](rebelmouse/layouts/posts/AGENTS.md) | Post page layouts. |
| [rebelmouse/layouts/sections/AGENTS.md](rebelmouse/layouts/sections/AGENTS.md) | Section page layouts. |
| [rebelmouse/layouts/authors/AGENTS.md](rebelmouse/layouts/authors/AGENTS.md) | Author page layouts. |
| [rebelmouse/layouts/tags/AGENTS.md](rebelmouse/layouts/tags/AGENTS.md) | Tag page layouts. |
| [rebelmouse/layouts/entry_editors/AGENTS.md](rebelmouse/layouts/entry_editors/AGENTS.md) | Entry editor layouts. |
| [rebelmouse/layouts/dashboards/AGENTS.md](rebelmouse/layouts/dashboards/AGENTS.md) | Dashboard page layouts. |
| [rebelmouse/layouts/components/AGENTS.md](rebelmouse/layouts/components/AGENTS.md) | Reusable layout fragments. |
| [rebelmouse/layouts/shared_elements/AGENTS.md](rebelmouse/layouts/shared_elements/AGENTS.md) | Shared element layouts. |
| [rebelmouse/layouts/custom_pages/AGENTS.md](rebelmouse/layouts/custom_pages/AGENTS.md) | Standalone custom pages. |
| [rebelmouse/layouts/editorial_modules/AGENTS.md](rebelmouse/layouts/editorial_modules/AGENTS.md) | Editorial module layouts. |
| [rebelmouse/layouts/email_layouts/AGENTS.md](rebelmouse/layouts/email_layouts/AGENTS.md) | Email rendering layouts. |
| [rebelmouse/layouts/other_layouts/AGENTS.md](rebelmouse/layouts/other_layouts/AGENTS.md) | Layouts whose type is `unknown`. |
| [rebelmouse/client_backends/AGENTS.md](rebelmouse/client_backends/AGENTS.md) | Client backend endpoint, schema and script contract. |
| [rebelmouse/feeds/AGENTS.md](rebelmouse/feeds/AGENTS.md) | Feed family overview. |
| [rebelmouse/feeds/graphql/AGENTS.md](rebelmouse/feeds/graphql/AGENTS.md) | GraphQL feed files and settings. |
| [rebelmouse/feeds/javascript/AGENTS.md](rebelmouse/feeds/javascript/AGENTS.md) | JavaScript feed script and settings. |

## Before you commit

- [ ] XML files are well-formed, the first `<block>` name equals the file base name, and any `path` attribute matches the nested folder path.
- [ ] No `DOCTYPE` or `ENTITY` declaration is present in layout XML.
- [ ] JSON files parse as objects and contain the required fields with the required types.
- [ ] File and folder names follow the path rules and use the correct layout type folder or feed type folder.
- [ ] Each client backend has `meta.json` and `script.js`; each feed has both required files.
- [ ] No runtime or derived fields were added to editable files.
- [ ] No entity was deleted or renamed by accident.
- [ ] `.gitkeep` and folder `AGENTS.md` files are still present.
- [ ] The shipped GitHub Actions workflow is still present at `.github/workflows/rm-vcs-signal.yml` and signals `git/v1/pulls`.
- [ ] `rebelmouse/rm_settings.json` was not added or changed unless the user asked.
