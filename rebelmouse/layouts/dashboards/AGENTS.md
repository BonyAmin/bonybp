# Dashboard layouts

Dashboard layouts configure dashboard pages.

## Mapping

| Folder | Layout type |
|---|---|
| `dashboards` | `dashboard` |

## Path and identity

A dashboard layout lives at `rebelmouse/layouts/dashboards/<name>.xml`. Nested folders below `dashboards` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `dashboards`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="EditorDashboard">
    <div class="dashboard">
      <h1>Dashboard</h1>
    </div>
  </block>
</blocks>
```

## Notes

- These layouts describe dashboard pages, not public site pages.
- Preserve the user's existing markup conventions; the example is structural only.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
