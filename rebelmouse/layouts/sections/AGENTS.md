# Section layouts

Section layouts are page layouts for section pages.

## Mapping

| Folder | Layout type |
|---|---|
| `sections` | `section_layout` |

## Path and identity

A section layout lives at `rebelmouse/layouts/sections/<name>.xml`. Nested folders below `sections` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `sections`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="Section">
    <section>
      <h1>Section title</h1>
    </section>
  </block>
</blocks>
```

## Notes

- Preserve the user's existing markup conventions. The example is structural only.
- A section layout controls a section page, not an individual post.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
