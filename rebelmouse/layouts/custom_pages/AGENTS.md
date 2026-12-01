# Custom page layouts

Custom page layouts define standalone pages that are not post, section, author or tag views.

## Mapping

| Folder | Layout type |
|---|---|
| `custom_pages` | `custom_page` |

## Path and identity

A custom page layout lives at `rebelmouse/layouts/custom_pages/<name>.xml`. Nested folders below `custom_pages` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `custom_pages`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="About">
    <main class="about">
      <h1>About us</h1>
    </main>
  </block>
</blocks>
```

## Notes

- Use a custom page for a standalone page that is not driven by a listing entity.
- Preserve the user's existing markup conventions; the example is structural only.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
