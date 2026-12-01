# Email layouts

Email layouts render email messages.

## Mapping

| Folder | Layout type |
|---|---|
| `email_layouts` | `email_layout` |

## Path and identity

An email layout lives at `rebelmouse/layouts/email_layouts/<name>.xml`. Nested folders below `email_layouts` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `email_layouts`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="WeeklyDigest">
    <div class="email">
      <h1>Weekly digest</h1>
    </div>
  </block>
</blocks>
```

## Notes

- Email markup has different client constraints from web pages; preserve the user's existing email conventions.
- The example is structural only and is not a complete email template.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
