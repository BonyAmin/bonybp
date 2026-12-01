# Editorial module layouts

Editorial module layouts define reusable modules used in the editing experience.

## Mapping

| Folder | Layout type |
|---|---|
| `editorial_modules` | `editorial_module` |

## Path and identity

An editorial module layout lives at `rebelmouse/layouts/editorial_modules/<name>.xml`. Nested folders below `editorial_modules` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `editorial_modules`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="Trending">
    <div class="trending">
      <h2>Trending</h2>
    </div>
  </block>
</blocks>
```

## Notes

- These layouts are editor-facing modules, not standalone public pages.
- Preserve the user's existing markup conventions; the example is structural only.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
