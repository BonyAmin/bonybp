# Entry editor layouts

Entry editor layouts configure the post editing screen: which fields appear and how they are arranged.

## Mapping

| Folder | Layout type |
|---|---|
| `entry_editors` | `entry_editor` |

## Path and identity

An entry editor layout lives at `rebelmouse/layouts/entry_editors/<name>.xml`. Nested folders below `entry_editors` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `entry_editors`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="StockEntryEditor">
    <div class="entry-editor">
      <label>Title</label>
      <input name="title" />
    </div>
  </block>
</blocks>
```

## Notes

- These layouts describe editor structure, not the published page.
- Preserve the user's existing field and markup conventions; the example is structural only.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
