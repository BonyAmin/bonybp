# Shared element layouts

Shared element layouts define elements reused across multiple pages.

## Mapping

| Folder | Layout type |
|---|---|
| `shared_elements` | `shared_element` |

## Path and identity

A shared element layout lives at `rebelmouse/layouts/shared_elements/<name>.xml`. Nested folders below `shared_elements` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `shared_elements`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="NewsletterSignup">
    <div class="newsletter-signup">
      <h2>Subscribe</h2>
    </div>
  </block>
</blocks>
```

## Notes

- A shared element is intended to be used from more than one place.
- Preserve the user's existing markup conventions; the example is structural only.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
