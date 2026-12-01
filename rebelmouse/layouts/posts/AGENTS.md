# Post layouts

Post layouts are page layouts for individual posts.

## Mapping

| Folder | Layout type |
|---|---|
| `posts` | `post_layout` |

## Path and identity

A post layout lives at `rebelmouse/layouts/posts/<name>.xml`. Nested folders below `posts` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `posts`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="Article">
    <article>
      <h1>Post title</h1>
    </article>
  </block>
</blocks>
```

## Notes

- Preserve the user's existing markup conventions. The example is structural only.
- A post layout controls one post view; do not use it as a reusable fragment.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
