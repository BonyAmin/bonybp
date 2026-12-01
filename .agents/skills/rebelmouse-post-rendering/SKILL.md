---
name: rebelmouse-post-rendering
description: Use when turning fetched post mappings into cards, lists, featured posts or rich post and listicle markup in RebelMouse layout XML. Covers rendering path choice, guarding, plain text versus trusted HTML, description_split and safe image and link output.
---

# Rendering fetched posts

This skill starts after data has been loaded. Read `rebelmouse-skeleton-data` for `fetch`, `let`, post queries and loop scope, `rebelmouse-post-fields` for the field allowlist, and `rebelmouse-skeleton-expressions` for expression syntax.

## Mental model

- `fetch resource="compat_posts"` produces a collection of processed post mappings.
- `fetch resource="compat_current_post"` produces one processed current-post mapping.
- A fetched item named `post` is not the normalized `page.post` helper. It is a value in the fetch scope and must be guarded according to the fields the query returned.
- Querying posts and rendering posts are separate concerns. Fetch and shape first; render later.

## Choose the rendering path

Prefer these approaches in order:

1. A verified post-list, post-card, hero or featured-story component stored in the repository whose data prop accepts the fetched collection or item.
2. A verified component with props for individual post fields.
3. Direct XHTML inside `for_each` when no suitable component contract exists.

Never assume a component accepts `posts`, `items` or `post`. Read the component file and confirm its prop type and exact name. A collection or post mapping normally passes through a declared `data` prop as a bare expression:

```xml
<create_element type="Article_List" items="featured_posts"></create_element>
```

Use the exact type and prop name you read from the repository, not the illustrative names above.

## Rendering a collection directly

```xml
<for_each in="posts" item="post">
  <article class="post-card">
    <if condition="post.post_url and post.headline">
      <a href="{{ post.post_url }}">
        <h2>{{ post.headline }}</h2>
      </a>
    </if>
  </article>
</for_each>
```

The loop item is available only inside the loop. Loop metadata such as `index`, `first` and `last` is direct iteration scope.

## Rendering one featured post

Shape one item before markup:

```xml
<let name="featured_post" value="posts|first"></let>
```

Then guard it:

```xml
<if condition="featured_post">
  <article class="featured-post">
    <if condition="featured_post.headline">
      <h2>{{ featured_post.headline }}</h2>
    </if>
  </article>
</if>
```

Do not index into a possibly empty collection without a guard or a safe shaping expression.

## Common post fields

Frequently useful processed fields include:

- `id`
- `headline`
- `post_url`
- `description`
- `description_split`, with processed HTML in `before_listicle` and `after_listicle`
- `body` when supplied by the resource and format
- `image` and generated crop fields
- `listicle`, including its `items` collection when present

Post payloads are broad compatibility mappings and vary by query, page type, format, site configuration and processing options. Treat every field beyond the established local pattern as optional. Guard objects before nested access. Read `rebelmouse-post-fields` for the full allowlist, including canonical fields for images, author, sections and tags, dates, and which fields to avoid.

## Plain text versus trusted HTML

Normal Skeleton interpolation escapes HTML. This is correct for headlines, labels, URLs and other plain values:

```xml
<h2>{{ post.headline }}</h2>
```

`post.headline` is plain text. Render it through ordinary interpolation.

It is not correct when the field intentionally contains processed HTML. `post.body` and `post.description` are processed HTML; rendering them through ordinary interpolation escapes their markup instead of producing elements.

When the intended output is the HTML stored in one of these fields, render it inside `dangerously_set_inner_html`:

- `post.body`
- `post.description`
- `post.subheadline`
- a listicle item's `body`
- a listicle item's `description`

The dangerous node does not render its own wrapper. Put the expression inside a real child XHTML element so the handler can render that child and resolve its text without escaping:

```xml
<if condition="post.description">
  <dangerously_set_inner_html>
    <div class="post-description">{{ post.description }}</div>
  </dangerously_set_inner_html>
</if>
```

For a body-first fallback:

```xml
<if condition="post.body">
  <dangerously_set_inner_html>
    <div class="post-body">{{ post.body }}</div>
  </dangerously_set_inner_html>
</if>
<elif condition="post.description">
  <dangerously_set_inner_html>
    <div class="post-description">{{ post.description }}</div>
  </dangerously_set_inner_html>
</elif>
```

Do not put the expression directly as the dangerous node's own text and do not self-close its child container.

Wrong:

```xml
<dangerously_set_inner_html>{{ post.description }}</dangerously_set_inner_html>
```

Correct:

```xml
<dangerously_set_inner_html>
  <div>{{ post.description }}</div>
</dangerously_set_inner_html>
```

If the design needs a plain-text excerpt rather than rich HTML, do not use the dangerous node. Strip the markup explicitly:

```xml
<p>{{ post.description|strip_html|truncate:180:'...' }}</p>
```

## Rendering description around a listicle

Processed post mappings expose `post.description_split` so a design can place the post copy before and after separately rendered listicle items. Use these server-produced fields instead of splitting `post.description` in Skeleton.

- `post.description_split.before_listicle` contains everything before the first recognized listicle tag.
- `post.description_split.after_listicle` contains everything after that tag.
- The matched listicle tag itself is removed from both values.
- Both paired and self-closing listicle tags are recognized, with or without attributes.
- When no listicle tag is present, `before_listicle` contains the complete processed description and `after_listicle` is empty.

The split is prepared by the platform after shortcode, HTML-list, smart-link and embedded-Skeleton processing. Do not reconstruct the marker, parse raw HTML or split on a hard-coded post ID.

When separately rendering structured listicle items, render the split HTML on either side. Guard `description_split` because a particular resource or legacy payload may omit it; only then fall back to the complete `post.description`:

```xml
<if condition="post.description_split">
  <if condition="post.description_split.before_listicle">
    <dangerously_set_inner_html>
      <div class="post-description-before-listicle">{{ post.description_split.before_listicle }}</div>
    </dangerously_set_inner_html>
  </if>

  <if condition="post.listicle and post.listicle['items']">
    <for_each in="post.listicle['items']" item="listicle_item">
      <article class="listicle-item">
        <if condition="listicle_item.headline">
          <h3>{{ listicle_item.headline }}</h3>
        </if>
        <if condition="listicle_item.body">
          <dangerously_set_inner_html>
            <div class="listicle-item-body">{{ listicle_item.body }}</div>
          </dangerously_set_inner_html>
        </if>
        <elif condition="listicle_item.description">
          <dangerously_set_inner_html>
            <div class="listicle-item-description">{{ listicle_item.description }}</div>
          </dangerously_set_inner_html>
        </elif>
      </article>
    </for_each>
  </if>

  <if condition="post.description_split.after_listicle">
    <dangerously_set_inner_html>
      <div class="post-description-after-listicle">{{ post.description_split.after_listicle }}</div>
    </dangerously_set_inner_html>
  </if>
</if>
<elif condition="post.description">
  <dangerously_set_inner_html>
    <div class="post-description">{{ post.description }}</div>
  </dangerously_set_inner_html>
</elif>
```

Do not render the complete `post.description` in addition to its split fields: that duplicates the surrounding copy and may preserve or render the listicle marker. If a verified listicle component owns item rendering, place that component between the two split fragments instead of recreating the item markup above.

For listicle markup in any context, guard the listicle and its item collection before iterating. Preserve the site's established listicle order and grouping behavior; do not assume the `items` array alone captures every presentation rule when `groups` or settings are present.

## Safety boundary for unescaped HTML

`dangerously_set_inner_html` deliberately disables escaping for descendant expressions. Use it only for trusted, server-processed RebelMouse HTML fields whose contract requires rich rendering.

Never use it for:

- Request parameters or search phrases.
- Arbitrary user-provided strings.
- Headlines, labels or URLs that should remain text.
- A value merely because its escaped output looks inconvenient.

Keep the authored child XHTML well formed. The dynamic field may contain nested markup, so use a container such as `div`, not `p` or `span`, around a post or listicle body.

## Images and links

- Guard the chosen image field before rendering it.
- Use the crop or image field established by the site or the component you read rather than guessing one.
- Use `post_url` when that is the confirmed link field in the fetched mapping.
- Put interpolated URLs in quoted attributes so normal escaping remains active.
- Use meaningful image alternative text, commonly a confirmed image-alt field with `headline` as a guarded fallback, or `alt=""` for a decorative image.
- Prefer a verified image or post-card component when editor behavior, responsive crops or lazy loading depends on it.
- Never author a `[rebelmouse-image ...]`-style bracket shortcode; it is rich-text post-body syntax, not layout XML.

## Final rules

- Fetch and shape before rendering.
- Prefer verified post components over recreating their behavior.
- Guard optional post and listicle fields.
- When rendering structured listicle items separately, place them between `description_split.before_listicle` and `description_split.after_listicle`.
- Use ordinary interpolation for text such as `headline`, labels and URLs.
- Use `dangerously_set_inner_html` with a child container for trusted post or listicle `body` and `description` HTML.
- Never use the dangerous node as a general escaping workaround.
- Keep selection, iteration and rendering responsibilities in their respective skills.
