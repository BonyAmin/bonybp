# Component layouts

Component layouts are reusable fragments that other layouts and pages can include.

## Mapping

| Folder | Layout type |
|---|---|
| `components` | `component` |

## Path and identity

A component layout lives at `rebelmouse/layouts/components/<name>.xml`. Nested folders below `components` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `components`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="Hero">
    <div class="hero">
      <h1>Welcome</h1>
    </div>
  </block>
</blocks>
```

## Notes

- A component is a reusable fragment; keep it focused on one piece of presentation.
- Preserve the user's existing markup and template conventions; the example is structural only.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
