# Tag layouts

Tag layouts are page layouts for tag listing pages.

## Mapping

| Folder | Layout type |
|---|---|
| `tags` | `tag_layout` |

## Path and identity

A tag layout lives at `rebelmouse/layouts/tags/<name>.xml`. Nested folders below `tags` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `tags`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="Tag">
    <section>
      <h1>Tag title</h1>
    </section>
  </block>
</blocks>
```

## Notes

- Preserve the user's existing markup conventions. The example is structural only.
- A tag layout controls a tag listing page, not an individual post.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
