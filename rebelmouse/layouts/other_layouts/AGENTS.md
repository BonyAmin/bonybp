# Other layouts

Other layouts hold layouts whose type is `unknown`.

## Mapping

| Folder | Layout type |
|---|---|
| `other_layouts` | `unknown` |

## Path and identity

An other layout lives at `rebelmouse/layouts/other_layouts/<name>.xml`. Nested folders below `other_layouts` are allowed but are organizational only.

The first `<block>` must have a `name` attribute equal to the file base name. If a `path` attribute is present, it must equal the nested folder path below `other_layouts`. Do not use `DOCTYPE` or `ENTITY` declarations.

## Minimal example

```xml
<blocks>
  <block name="Legacy">
    <div class="legacy">
      <p>Legacy layout</p>
    </div>
  </block>
</blocks>
```

## Notes

- Use this folder only when the layout does not belong to a defined type.
- Prefer a specific type folder when one applies; the example is structural only.

Full layout contract: [../AGENTS.md](../AGENTS.md). Parent: [../../AGENTS.md](../../AGENTS.md). Repository: [../../../AGENTS.md](../../../AGENTS.md).
