# Author layouts

Author layouts are page layouts for author pages.

## Mapping

| Folder | Layout type |
|---|---|
| `authors` | `author_layout` |

## Path and identity

An author layout lives at `rebelmouse/layouts/authors/<name>.xml`. Nested folders below `authors` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `authors`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="Author">
    <section>
      <h1>Author name</h1>
    </section>
  </block>
</blocks>
```

## Notes

- Preserve the user's existing markup conventions. The example is structural only.
- An author layout controls an author page, not an individual post.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
