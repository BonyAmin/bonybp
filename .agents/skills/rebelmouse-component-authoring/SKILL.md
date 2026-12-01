---
name: rebelmouse-component-authoring
description: Define or edit RebelMouse components under rebelmouse/layouts/components and place them with create_element. Use when changing a component interface, props, slots, skin, component HTML, CSS or JavaScript, or when authoring or reviewing a component call site.
---

# RebelMouse Component Authoring

A component has two sides:

1. The definition file declares the public interface and the implementation.
2. The call site renders that definition with `create_element`, passes props as attributes and supplies slots through direct `slot_content` children.

At render time the platform resolves the component type, evaluates its props, opens component-local scope, renders the single skin and places caller-provided content into matching slots.

## Find component files in the repository

- Component definitions live at `rebelmouse/layouts/components/<name>.xml`.
- Shared elements live at `rebelmouse/layouts/shared_elements/<name>.xml`.
- Regular layouts live at `rebelmouse/layouts/<type-folder>/<name>.xml`.
- Discover a component by listing and reading these files. Read an existing component before calling or changing it.
- Never invent a component name. A `create_element` type must match a definition that already exists or that you create in the same task.

When the user asks for a new component, create `rebelmouse/layouts/components/<name>.xml` first, then call it. The first `<block>` name must equal the file base name. If a `path` attribute is present, it must equal the nested folder path below `components`.

## Definition artifact

Preserve the component container already in the file. A typical component file is:

```xml
<blocks>
  <block name="hero_banner" type="components_2">
    <rm_component type="hero_banner">
      <interface>
        <props_definitions>
          <prop_definition name="headline" type="string" default_value="Untitled"/>
          <prop_definition name="items" type="data"/>
        </props_definitions>
        <slot_definitions>
          <slot_definition name="body" type="content" min_children="1" max_children="3"/>
        </slot_definitions>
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

- Preserve existing `blocks`, `block`, `rm_component`, `interface`, `skins`, `skin`, `abtests` and `abtest` wrappers.
- The `skins` and `skin` wrappers are structural. A component has exactly one skin. Keep the wrapper the file delivered. Never add a second `skin`, rename one or present skins as a way to vary a component. Vary presentation with props instead.
- Only `html`, `javascript` and `css` are supported `component_file` types.
- `component_file` nodes use `skl_unwrap="true"`.
- Edit the single declared skin. If an older file carries several skins, edit the first and leave the rest untouched unless the user explicitly asks for cleanup.
- Do not add unsupported component-file types or duplicate `styles` or `component_javascript` containers.

## Interface props

Props live in `interface > props_definitions > prop_definition`.

Supported prop types:

- `string`
- `int`
- `boolean`
- `data`

Use `default_value` for optional defaults. Choose names that describe the component API rather than one current call site.

Some prop names are reserved because they collide with attributes that `create_element` already owns. Do not declare a prop named `_`, `name`, `skin`, `type` or `loading`, in any capitalization, and do not declare a prop whose name begins with `rm_`. When the natural name is taken, qualify it for the component domain, for example `card_type` instead of `type` or `author_name` instead of `name`.

## Slots

Slots live in `interface > slot_definitions > slot_definition`. Relevant attributes are `name`, `type`, `min_children` and `max_children`.

- Only declare props and slots the component actually uses.
- Preserve existing API names unless a breaking change is explicitly intended.
- Treat `min_children` and `max_children` as interface metadata, not as proof of runtime validation.

## Post-shaped data props

Decide whether the component's content is real site posts or arbitrary caller-supplied content before defining its interface.

- A single post uses one `data` prop named `post`.
- A list of posts, such as a feed, a latest-news widget or related stories, uses one `data` prop named `posts`.
- Do not split post-shaped content into individual `string` props for headline, image URL, date and so on. Pass the whole post or post array through one `data` prop and let the component HTML read fields from it.
- Read post fields only through the allowlist in `rebelmouse-post-fields`. Confirm every field name before writing markup or an expression that reads `props.post` or `props.posts`.

## HTML component file

The HTML file contains visible markup and layout nodes:

```xml
<component_file type="html" skl_unwrap="true">
  <section id="hero-{{ instance_id }}">
    <h2>{{ props.headline }}</h2>
    <slot name="body"/>
  </section>
</component_file>
```

Component-local scope exposes:

- `props`, containing evaluated prop values.
- `instance_id`, unique to the rendered instance.

Use `<slot name="..."/>` to place caller content. Slot names must match declared definitions and call-site `slot_content` names.

A slot may carry default content that renders when the caller supplies no matching `slot_content`:

```xml
<slot name="header">
  <h2>{{ props.headline }}</h2>
</slot>
```

Prefer a sensible default over an empty slot for any slot a caller can reasonably omit. Each rendered slot is wrapped in `<div class="rm-slot" data-slot-name="...">`, so CSS can target a slot by name without depending on what the caller placed inside it.

A component HTML file may shape a received `data` prop locally with `let` before rendering it:

```xml
<let name="stacked_posts" value="props.posts|slice:1:4"></let>
<for_each in="stacked_posts" item="post">
  <h3>{{ post.headline }}</h3>
</for_each>
```

There is no bracket-range slice in this language. `props.posts[1:4]` is invalid. Use the `slice:start:end` pipe for every range operation. Before writing the HTML file, scan every bracket expression for a colon and rewrite a match as a `slice` pipe.

Conditional rendering uses `<if condition="...">`, `<elif condition="...">` and `<else>`. Do not write a structured or JSON-shaped condition attribute in place of a real `condition` expression. Repetition uses `<for_each in="..." item="...">`. The only authoring attributes are `in` and `item`; do not substitute `items` or `as`. `count` is the collection total on every iteration, and the current one-based position is `index + 1`.

### Post cards use article with elid

When a component renders a self-contained post, such as a card, teaser or article body, wrap it in `<article>` carrying the post ID:

```xml
<article elid="{{ props.post.id }}" data-user-prefs="{{ props.post.id }}" class="post_article card">
  ...
</article>
```

This is a functional contract, not a styling convention. The frontend mounts editorial preference controls by matching `article[elid], [data-user-prefs]`. A post card built from a plain `div`, or an `article` without these attributes, loses those controls. Use the real post ID from the post-shaped prop and never invent one. A component that renders something other than a post does not need `article`.

### dynamic_tag for a caller-chosen element

When the element name itself must vary, use `dynamic_tag` rather than a chain of `if` branches around near-identical markup:

```xml
<dynamic_tag tag="{{ props.heading_level }}" class="card__title">{{ props.headline }}</dynamic_tag>
```

- `tag` is required and names the HTML element to render. It is consumed and does not appear in the output.
- Every other attribute passes through to the generated element unchanged.
- Resolve `tag` to a valid HTML element name. Pair it with a `default_value` on the prop so an omitted prop cannot produce an empty tag name.

### Images inside a component

Never author a `[rebelmouse-image ...]`-style bracket shortcode in component HTML. That syntax belongs to the rich-text post-body editor, is not a node the component pipeline understands and bypasses the editable `Image` component.

Two legitimate cases exist inside a component:

- Hardcoded or decorative imagery the component itself owns, such as an icon, a background illustration or a fixed brand image. Resolve a real asset through the available asset discovery path or reuse an existing repository asset, then render it through the site's discovered `Image` component. Never a raw `<img/>` and never a shortcode for this case.
- Dynamic per-item imagery driven by a post-shaped `data` prop, for example `{{ post.image }}` inside a `for_each` over `props.posts`. A plain XHTML `<img src="{{ post.image }}" alt="..."/>` is correct here. The component HTML is the rendering implementation for that dynamic data. Use the canonical `image` field from `rebelmouse-post-fields` and never a guessed field name or a shortcode.

## Call site contract

```xml
<create_element
  type="article_list"
  headline="{{ page.path }}"
  count="5"
  enabled="true"
  items="posts|slice:0:5"
/>
```

- `type` is required and must be a discovered or newly created component name.
- `site_id` is optional. Omit it to use the current site.
- Do not write a `skin` attribute. Preserve a `skin` attribute already present on an existing call you are editing, but never add one.
- Other attributes must match discovered prop definitions.
- `loading`, when present, supports `eager` or `lazy` and defaults to `eager`. Omit it unless deferred slot rendering is intentional.
- Never use `name` in place of `type`, and never write the component name as a bare XML element.

`string`, `int` and `boolean` props may contain `{{ ... }}` interpolation before their type is parsed. Pass valid integer text to `int` props. For predictable booleans, use `true` or `false`. An empty boolean is false, the string `false` is false, and other non-empty strings are true. Omitted props use their declared `default_value` when one exists.

`data` props receive a bare expression, not interpolation:

```xml
<create_element type="article_list" items="posts|slice:0:5"/>
```

Do not write `items="{{ posts }}"`.

Slot content is supplied as direct children:

```xml
<create_element type="card">
  <slot_content name="header">
    <h2>{{ page.path }}</h2>
  </slot_content>
  <slot_content name="body">
    <p>{{ page.href }}</p>
  </slot_content>
</create_element>
```

- Every `slot_content` needs a discovered `name`. An unnamed `slot_content` is an error, not an unnamed default.
- `slot_content` must be a direct child of `create_element`.
- Multiple slot contents with the same name are merged in authored order.
- Content for a slot the component does not place is unused.
- A slot the caller does not fill keeps the component's own default content. Omitting a `slot_content` means use the default, not blank the slot.

The component skin renders with component-local `props` and `instance_id`. Caller-provided slot content is authored in caller scope. Pass data through props when the component owns its rendering. Use caller variables such as `page` or fetched data inside caller-provided slot content. Do not rely on slot content being able to reference the component's `props`, and do not attempt to pass `instance_id` from the caller.

Fetch and shape data before the call:

```xml
<fetch resource="compat_posts" as="posts" source="frontpage" limit="6"/>
<let name="featured_posts" value="posts|slice:0:3"/>
```

Then pass the derived value as a data prop:

```xml
<create_element type="article_list" items="featured_posts"/>
```

## Component CSS

Component CSS belongs in the singular `styles` node:

```xml
<component_file type="css" skl_unwrap="true">
  <styles><![CDATA[
  .hero { padding: var(--spacing-lg); }
  ]]></styles>
</component_file>
```

- Scope selectors to confirmed component markup.
- Preserve design-system tokens and existing conventions.
- Component CSS can contain interpolation when dynamic values are required, including `props.*` and `instance_id`.
- Do not impose global page resets from a component stylesheet.
- Never XML-entity-escape anything inside the `CDATA` block. Write CSS literally and unescaped.

## Component JavaScript

Component JavaScript belongs in the singular `component_javascript` node:

```xml
<component_file type="javascript" skl_unwrap="true">
  <component_javascript><![CDATA[
  function initializeHero(instance, props) {
    instance.dataset.variant = props.variant || "default";
  }

  initializeHero(instance, props);
  ]]></component_javascript>
</component_file>
```

The backend automatically wraps this body in `window.REBELMOUSE_STDLIB.components.wireComponent(...)` and supplies `instance` and `props`.

Therefore:

- Write a handler body, not another `wireComponent` registration.
- Do not use interpolation inside JavaScript text.
- Prefer non-data props for JavaScript configuration.
- Do not assume server-side `data` prop collections are serialized into the runtime `props` object.
- Scope DOM queries to `instance` so multiple component instances remain independent.
- Use `rebelmouse-frontend-runtime` for lifecycle helpers, observers, events or runtime APIs.
- Never XML-entity-escape anything inside the `CDATA` block. Write `&&`, `<`, `>`, and literal quotes as-is. Writing `&amp;&amp;` for `&&` changes the JavaScript token stream and breaks the script.
- Never wrap the handler body in `document.addEventListener('DOMContentLoaded', ...)` or an equivalent `readyState` check. The backend wrapping already provides correct timing. Write the behavior directly in the top-level body.

## Integrity rules

- Preserve component type and existing public API unless the requested scope explicitly changes them.
- Keep each concern in its matching component file.
- Do not add unsupported component-file types.
- Do not duplicate `styles` or `component_javascript` containers.
- Do not convert component JavaScript to page-level `<javascript>` or the reverse.
- Do not author a structured condition attribute in place of `if`/`elif`/`else condition="..."`.
- Do not author a structured or JSON loop descriptor in place of `for_each`, and do not treat `count` as a per-iteration counter.
- No `DOMContentLoaded` listener or `readyState` check anywhere in `component_javascript`.
- No XML entity inside a `component_javascript` or component `styles` CDATA block.
- Inspect call sites before making a breaking prop or slot change when those call sites are present in the repository.

## Safe authoring sequence

1. List and read candidate component definitions.
2. Select the component whose existing responsibility best matches the request, or create the requested definition file.
3. Read its prop and slot interface.
4. Prepare required data in caller scope, confirming post field names with `rebelmouse-post-fields` first.
5. Author or edit the component artifact, then the `create_element` call using only confirmed props and slots.
6. Preserve existing loading behavior and existing skin structure unless the task requires changing them.
