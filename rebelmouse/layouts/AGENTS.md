# Layouts

Layouts are XML templates that control how pages and reusable fragments render on the site. One layout is one `.xml` file.

## Before authoring

Read [`.agents/skills/rebelmouse-layout-authoring/SKILL.md`](../../.agents/skills/rebelmouse-layout-authoring/SKILL.md) before editing a layout; it is the file-level contract for layout work. Sibling skills an author may need are `rebelmouse-skeleton-expressions`, `rebelmouse-skeleton-data`, `rebelmouse-post-fields`, `rebelmouse-post-rendering`, `rebelmouse-component-authoring`, `rebelmouse-visual-design`, `rebelmouse-asset-selection`, `rebelmouse-posts-element` and `rebelmouse-frontend-runtime`, plus `rebelmouse-ad-optimization` only when the user asks about ads.

## Path and identity

A layout lives at:

```text
rebelmouse/layouts/<type-folder>/<optional-nested-folders>/<name>.xml
```

The file base name without `.xml` is the layout name and its identity. The type folder selects the layout type; the `type` attribute on the XML block does not. The examples in this document and the type guides omit the optional `type` attribute because it does not select the folder or entity type. Nested folders are organizational only and are not part of identity.

## Type folders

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

## XML rules

- The XML must be well-formed.
- The first `<block>` element must have a `name` attribute equal to the file base name.
- The examples use the common `<blocks><block ...></block></blocks>` shape; the first `<block>` inside it must carry the `name` and optional `path` rules below.
- If the first `<block>` has a `path` attribute, it must equal the nested folder path below the type folder, using `/` separators and no leading or trailing slash. Omitting `path` is allowed.
- Do not use `DOCTYPE` or `ENTITY` declarations. They are rejected.
- Do not create the protected generated names `__layouts_extras__` or `__compiled_design_system__`. They are generated artifacts, not authored layouts.

The platform derives the layout title (`title` equals the name), `is_custom=true`, `is_public=true`, the XML content and the nested folder list. You only compose the XML.

## Minimal example

```xml
<blocks>
  <block name="Hero">
    <div class="hero">
      <h1>Welcome</h1>
    </div>
  </block>
</blocks>
```

This file would be `rebelmouse/layouts/components/Hero.xml`.

Markup inside the block is ordinary XHTML/HTML plus RebelMouse layout elements. The repository does not impose a templating language. Preserve the user's existing layout conventions and imitate similar layouts already present in the repository. Common elements seen in real layouts include `<blocks>`, `<block>`, `<create_element type="...">`, `<render_element type="...">`, `<load_element type="...">`, `<rm_component type="...">`, `<include template="...">` and `<call_block name="...">`; that list is illustrative, not a required schema.

## Previewing layout edits

To preview edited layouts on a branch before committing, use [`.agents/skills/rebelmouse-draft-preview/SKILL.md`](../../.agents/skills/rebelmouse-draft-preview/SKILL.md). It pushes dirty layout XML files as branch drafts and prints the branch draft preview URL. The VCS layout-draft selector is `rmvcs_draft`; set it to the `user_id` returned by `vcs_get_draft_preview_context`. The older `draft` parameter is the post-preview flag and does not select a VCS layout draft. The first cut previews only creates and updates, not deletes, renames or tombstones.

## Type guides

- [posts/AGENTS.md](posts/AGENTS.md)
- [sections/AGENTS.md](sections/AGENTS.md)
- [authors/AGENTS.md](authors/AGENTS.md)
- [tags/AGENTS.md](tags/AGENTS.md)
- [entry_editors/AGENTS.md](entry_editors/AGENTS.md)
- [dashboards/AGENTS.md](dashboards/AGENTS.md)
- [components/AGENTS.md](components/AGENTS.md)
- [shared_elements/AGENTS.md](shared_elements/AGENTS.md)
- [custom_pages/AGENTS.md](custom_pages/AGENTS.md)
- [editorial_modules/AGENTS.md](editorial_modules/AGENTS.md)
- [email_layouts/AGENTS.md](email_layouts/AGENTS.md)
- [other_layouts/AGENTS.md](other_layouts/AGENTS.md)

Parent: [../AGENTS.md](../AGENTS.md). Repository rules: [../../AGENTS.md](../../AGENTS.md).
