---
name: rebelmouse-layout-authoring
description: Use when creating or editing a RebelMouse layout XML file under rebelmouse/layouts/ in this exported content repository. Covers layout path and type folders, wrapper shapes, composition order, node and attribute provenance, the XML and XHTML dialect, CSS and JavaScript placement, and the pre-write checklist.
---

# RebelMouse layout authoring

These files are content, not application code. Read the target file in full before editing and inspect similar layouts already in the repository for conventions. Use this skill for the file-level contract; read `rebelmouse-skeleton-expressions`, `rebelmouse-skeleton-data`, `rebelmouse-post-fields` and `rebelmouse-post-rendering` for the template syntax and data details.

## Path, type folder and identity

A layout lives at:

```text
rebelmouse/layouts/<type-folder>/<optional-nested-folders>/<name>.xml
```

- The file base name without `.xml` is the layout name and its identity.
- The type folder selects the layout type. A `type` attribute on the XML block does not select the folder or entity type.
- Nested folders below a type folder are organizational only. They are not part of identity.
- The first `<block>` element must have a `name` attribute equal to the file base name.
- If the first `<block>` has a `path` attribute, it must equal the nested folder path below the type folder, using `/` separators and no leading or trailing slash. Omitting `path` is allowed.
- Do not use `DOCTYPE` or `ENTITY` declarations. They are rejected.
- Do not create the protected generated names `__layouts_extras__` or `__compiled_design_system__`.

The valid type folders are exactly these twelve. Do not use any other folder name for a layout.

| Folder | Layout type |
|---|---|
| `posts` | `post_layout` |
| `sections` | `section_layout` |
| `authors` | `author_layout` |
| `tags` | `tag_layout` |
| `entry_editors` | `entry_editor` |
| `dashboards` | `dashboard` |
| `components` | `component` |
| `shared_elements` | `shared_element` |
| `custom_pages` | `custom_page` |
| `editorial_modules` | `editorial_module` |
| `email_layouts` | `email_layout` |
| `other_layouts` | `unknown` |

To add a layout, choose the matching type folder, create only the `.xml` file, and keep the folder `.gitkeep` and `AGENTS.md` in place. Do not move an existing layout between type folders to retype it.

## Preserve the delivered wrapper shape

Work with the wrappers present in the file. Do not add or remove containers merely because another layout uses a different shape.

A regular layout commonly preserves:

```xml
<blocks>
  <block>
    <abtest>
      ...
    </abtest>
  </block>
</blocks>
```

The outer `abtests` container may be absent. Preserve whichever representation the file uses.

A component layout under `components/` commonly preserves this shape. The names below are illustrative; preserve the names in the file you are editing.

```xml
<blocks>
  <block name="Hero_Banner" type="components_2">
    <rm_component type="Hero_Banner">
      <interface>
        <props_definitions>...</props_definitions>
        <slot_definitions>...</slot_definitions>
      </interface>
      <skins>
        <skin name="default">
          <abtests>
            <abtest name="Primary">
              <component_file type="html" skl_unwrap="true">...</component_file>
              <component_file type="javascript" skl_unwrap="true">
                <component_javascript><![CDATA[
                ]]></component_javascript>
              </component_file>
              <component_file type="css" skl_unwrap="true">
                <styles><![CDATA[
                ]]></styles>
              </component_file>
            </abtest>
          </abtests>
        </skin>
      </skins>
    </rm_component>
  </block>
</blocks>
```

Preserve existing `blocks`, `block`, `rm_component`, `interface`, `props_definitions`, `prop_definition`, `slot_definitions`, `slot_definition`, `skins`, `skin`, `abtests` and `abtest` wrappers. A component has one skin in this system; do not add a second `skin` or offer skins as a way to vary a component. Only `html`, `javascript` and `css` are supported `component_file` types.

Most non-component layouts use named tabs:

```xml
<rm_tabs skl_unwrap="true">
  <rm_wrapper name="HTML" skl_unwrap="true">...</rm_wrapper>
  <rm_wrapper name="Data Sources" skl_unwrap="true">...</rm_wrapper>
  <rm_wrapper name="Meta &amp; Others" skl_unwrap="true">...</rm_wrapper>
  <rm_wrapper name="JS" skl_unwrap="true">...</rm_wrapper>
  <rm_wrapper name="CSS" skl_unwrap="true">...</rm_wrapper>
</rm_tabs>
```

Preserve the wrappers and order already present. Keep each concern in its existing wrapper:

- `HTML` contains visible composition, component instances, shared elements, legal XHTML, loops and render-time branches.
- `Data Sources` contains `data_source`, `fetch` and data-shaping `let` nodes.
- `Meta & Others` contains metadata and non-visual configuration such as `add_to_content`.
- `JS` contains page-level `javascript` nodes.
- `CSS` contains page-level `styles` nodes.

Do not move a node between wrappers just to make the file resemble an example.

## A/B variants

Preserve the variant structure that is actually present in the file.

- When the file has one `abtest` node, edit that one.
- When the file has several sibling `abtest` nodes, edit the first child `abtest` node unless the user explicitly names a different variant.
- Leave the other `abtest` nodes untouched.
- Do not add or clone `abtest` or `abtests` nodes to simulate a new variant, and do not invent a variant that is not already present.
- Do not change an existing variant's identity or experiment metadata to make it look new.
- New variants are created in the product UI, not by editing the XML file.

## Composition order

Prefer these choices in order:

1. An existing component already stored under `rebelmouse/layouts/components/`.
2. An existing shared element already stored under `rebelmouse/layouts/shared_elements/`.
3. Design-system tokens, variables, classes and patterns already used by the site.
4. Well-formed structural XHTML in a legal XHTML location.
5. Scoped CSS.
6. JavaScript only when behavior actually requires it.

For a targeted edit, preserve an existing raw-XHTML pattern when replacing it would create unnecessary structural churn. Do not wrap XHTML in invented semantic nodes. Preserve existing `user_code`; add a new `user_code` only when the user explicitly asks for it.

## Component calls and shared elements

Read the component or shared-element file before referencing it. Do not invent component names, shared-element names, props or slots.

A component instance uses `create_element`:

```xml
<create_element type="Article_Card" variant="featured">
  <slot_content name="content">...</slot_content>
</create_element>
```

- `type` is the component name. Do not use `name`.
- Other attributes must match the component's declared props.
- `slot_content` must be a direct child of `create_element`.
- Data props receive a bare expression, not `{{ ... }}`.
- Do not write a `skin` attribute. Preserve one already present on an existing call, but never add one.
- Pass data through props when the component owns its rendering. Slot content is authored in caller scope and cannot read the component's `props` or `instance_id`.

The component name, prop and slot in the example are illustrative. Use the real values from the component file you read.

A shared element uses `call_block`:

```xml
<call_block name="Site Footer"/>
```

- `name` is required. Do not use `type`.
- A shared element is a reference, not a bare element name.

The shared-element name in the example is illustrative. Use the real name of the shared-element file you read.

If the user explicitly asks for the existing top bar and footer, use the site's existing shared-element files. The CMS defaults are named `Top Bar` and `Footer`; look under `rebelmouse/layouts/shared_elements/` and call the names actually present. If a `page_layout`-type component exists with suitable slots, mount the top bar and footer in those slots; otherwise place the top-bar call first and the footer call last in the visible HTML composition. Do not add this shell automatically to layouts that did not ask for it.

## Node and attribute provenance

Every element name must come from one of these sources:

1. The file being edited.
2. The documented authored node set: `blocks`, `block`, `abtests`, `abtest`, `rm_tabs`, `rm_wrapper`, `rm_component`, `interface`, `props_definitions`, `prop_definition`, `slot_definitions`, `slot_definition`, `skins`, `skin`, `component_file`, `component_javascript`, `create_element`, `call_block`, `slot`, `slot_content`, `user_code`, `styles`, `javascript`, `data_source`, `fetch`, `source`, `let`, `add_to_content`, `if`, `elif`, `else`, `choose`, `when`, `otherwise`, `for_each`, `dynamic_tag` or `dangerously_set_inner_html`.
3. A sibling skill that explicitly documents the node as authored syntax.
4. A component or shared-element name found by reading the repository. Use those names only as `create_element type=` or `call_block name=`, never as bare element names.
5. Standard XHTML in a location where XHTML is legal.

`load_element`, `render_element` and `component_styles` are generated by the build from `create_element` and component `styles`. Never author them directly. Do not write plausible but unverified nodes such as `custom_html`, `html_block`, `raw_section` or `raw_section_wrapper`.

Every attribute must come from the node's documented contract, a component interface read from the repository, or standard XHTML. A plausible-sounding attribute is still fabricated, and it usually fails silently.

- `let` requires exactly `name` and `value`. Do not substitute `var_name`, `var` or `id`.
- `for_each` requires exactly `in` and `item`. Do not substitute `items` or `as`.
- `create_element` uses `type`; `call_block` uses `name`.

### Backend-assigned metadata

`data-rm-ld-id`, `data-rm-friendly-name`, `rm-fetch-limit` and `data-rm-post-count` are backend-assigned editor metadata. Preserve one exactly on a node that already carries it. Never invent a value for a newly authored node and never renumber one; the platform assigns it on save.

### Structured condition attributes

`data-test-structured` and `data-condition-structured` are real editor metadata. They hold a JSON `{left, operator, right}` object derived from the real `condition` expression so the visual builder can show form fields.

- Always write the real `condition` expression. A node carrying only a structured attribute has no condition and renders unconditionally.
- Do not hand-author the structured attribute. Leaving it out is safe and self-healing; a hand-written value that disagrees with the expression is the real hazard.
- The builder can express only presence, `==`, `>`, `<`, `>=` and `<=`. Conditions using `and`, `or`, `not` or `in` have no structured equivalent.
- Preserve an existing structured attribute unchanged only when you are not changing that node's condition. If you change the condition, drop the structured attribute and let the editor regenerate it.

### Do not add runtime fields

Editable files contain the source representation only. Do not add runtime or derived fields such as `_id`, `siteID`, `lastModification`, `error`, `compiledSource`, `authors`, counters or timestamps.

## Entry editor layouts

Layouts under `rebelmouse/layouts/entry_editors/` configure the post editing screen, not the published page.

- Elements are `ee_`-prefixed, for example `ee_headline`, `ee_body`, `ee_authors`, `ee_right_rail_wrapper` and `ee_topbar`. Never author un-prefixed stand-ins such as `<headline/>`, `<leading_media/>` or `<right_rail>`.
- The entry editor renders through React on the server. An inline `style="..."` string attribute fails the page with an error. Do not write one.
- A `<styles>` block is not supported there. Put CSS for the entry editor in its existing `user_code` as a `<style>` element instead.
- Preserve existing field names and markup conventions.

## XML and XHTML dialect

Layout files are parsed as XML, while XHTML inside legal locations is later rendered for a browser. Every write must satisfy both models.

- Element and attribute names are case-sensitive. Preserve the casing established by the file and the documented nodes.
- Properly nest all elements. An element opened inside another element must close before its parent closes.
- Quote every attribute value.
- Every non-void XHTML element must use an explicit matching closing tag, even when empty: `<div></div>`, `<section></section>`, `<span></span>`, `<script></script>`, `<iframe></iframe>`.
- Never self-close a non-void XHTML element. Forms such as `<div/>`, `<section/>` or `<span/>` are forbidden because browsers can consume later markup.
- XHTML void elements must have no children and must use XML self-closing syntax. The supported void set is `area`, `base`, `br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `param`, `source`, `track` and `wbr`. Write `<img/>`, `<br/>` and `<input/>`; do not write `<img>`, `<br>` or `<img></img>`.
- Empty Skeleton/RebelMouse semantic nodes may use XML self-closing syntax, such as `<fetch .../>`, `<let .../>`, `<call_block .../>` or `<slot .../>`. Preserve the surrounding style for unrelated nodes.
- HTML-style boolean attributes need explicit XML values, for example `allowfullscreen="allowfullscreen"`, not bare `allowfullscreen`.
- Outside CDATA, use only the XML named entities `&amp;`, `&lt;`, `&gt;`, `&quot;` and `&apos;`. Use literal Unicode or numeric references instead of HTML-only entities such as `&nbsp;` or `&mdash;`.
- Treat CDATA and comments as opaque. Preserve their boundaries and do not apply XHTML empty-element or entity rewrites inside them.

## CSS and JavaScript placement

- Keep CSS inside `<styles><![CDATA[...]]></styles>` in the CSS wrapper or a component CSS file.
- Keep page-level JavaScript inside `<javascript priority="..."><![CDATA[...]]></javascript>` in the JS wrapper.
- Supported JavaScript priority values are `active`, `normal`, `medium` and `low`. Preserve an existing value when editing. For newly authored nodes, set `priority="normal"` unless the user explicitly requests different timing or an existing inspected pattern on the same page establishes one.
- Never wrap page-level or component JavaScript in `document.addEventListener('DOMContentLoaded', ...)` or an equivalent `readyState` check. Scripts render at the end of the body, after page content, so the guard is redundant at best and can never fire at worst. Write the behavior directly in the node body.
- Never apply XML entity escaping inside a `<![CDATA[...]]>` block. Write `&&`, `<`, `>`, `"` and `'` as literal characters. `&amp;&amp;` inside JavaScript changes the token stream and breaks the script.
- Component JavaScript is a handler body, not a registration. The backend wraps it and supplies `instance` and `props`. Do not call the component wiring function again, do not use Skeleton interpolation in JavaScript text, and scope DOM queries to `instance`.
- Write CSS selectors only for authored XHTML, confirmed design-system classes, inspected component markup or built-in element output. Skeleton node names are not rendered DOM selectors.
- Do not duplicate `styles` or `component_javascript` containers, and do not convert component JavaScript to page-level `javascript` or the reverse.
- Never author a `[rebelmouse-image ...]`-style bracket shortcode. It belongs to the rich-text post-body editor, not to layout XML.

## Pre-write checklist

Before saving the file, confirm:

1. The XML is well-formed, the first `<block>` name equals the file base name, and any `path` attribute matches the nested folder path.
2. The wrapper shape and the existing variant structure are preserved; no `abtest` was added or cloned, and any edited `abtest` is the user-named variant or the first child `abtest` when the user did not name one.
3. Every `create_element` uses `type`, every `call_block` uses `name`, and every referenced component or shared-element name, prop and slot was read from the repository.
4. No bare expression contains a colon inside brackets (`[a:b]`). A range uses `|slice:start:end`. Check component HTML files as carefully as page markup.
5. Every post field read from a post mapping is on the allowlist in `rebelmouse-post-fields`, and optional values are guarded.
6. Every `if`/`elif` condition is the real `condition` expression, has no pipe and no bracket index, and does not rely on a structured attribute.
7. No backend-assigned `data-rm-*` value was invented, no fabricated node or attribute was added, and no runtime field was introduced.
8. Entry editor files use `ee_` elements, no inline `style` string and no `<styles>` block.
9. The XML/XHTML dialect rules hold, CDATA content is not escaped, and no `DOMContentLoaded` or `readyState` wrapper was added.
10. The diff is limited to the requested result, and each concern is in its correct wrapper or component file.

## Validation

- Parse the written file with an XML parser before finishing. Reject any `DOCTYPE` or `ENTITY` declaration.
- Re-read the file after saving and verify the first `<block>` name and optional `path`.
- Check every expression against `rebelmouse-skeleton-expressions` and every data flow against `rebelmouse-skeleton-data`.
- Report the result as written to the branch. It takes effect when the branch is imported and applied; it is not live until then.
