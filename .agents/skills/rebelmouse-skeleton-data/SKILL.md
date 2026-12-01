---
name: rebelmouse-skeleton-data
description: Use when loading, shaping, querying, iterating or reading page context in RebelMouse layout XML. Covers data_source, fetch, let, compat_posts and compat_current_post queries, for_each loop scope and the page context surface.
---

# Skeleton data, queries and page context

This skill covers how template data is loaded, shaped, queried, iterated and read from page context. Read `rebelmouse-skeleton-expressions` for the expression grammar and `rebelmouse-post-fields` for which fields a fetched post exposes.

## Required data flow

The required flow is:

1. `fetch` loads a resource into an intermediate source variable.
2. `let` creates every collection, item or derived variable that later XML consumes.
3. Later markup, conditions, loops or components consume the `let` variables, not the intermediate fetch result directly.

## `data_source`

`source="filtered"` is the default a new `data_source` starts from, not a restriction. A typical new source is `<fetch limit="0" resource="compat_posts" as="temporary_source" source="filtered"/>`. Use `filtered` unless the request needs another mode.

When the fetch uses `source="multi"` inside a `data_source`, its nested `<source>` children belong to the `data_source` as siblings of `<fetch>`, not inside the `fetch` element:

```xml
<data_source data-rm-friendly-name="Mixed feed">
  <fetch resource="compat_posts" as="temporary_source" source="multi" limit="8"/>
  <source name="frontpage" limit="4"/>
  <source name="filtered" from_tags="featured" limit="4"/>
  <let name="mixed_posts" value="temporary_source"/>
</data_source>
```

The build step moves those `<source>` siblings into the fetch. A bare `fetch` written outside a `data_source` keeps its `<source>` children nested inside it instead.

Group one logical fetch pipeline in `data_source` when that matches the surrounding layout:

```xml
<data_source data-rm-friendly-name="Featured posts" rm-fetch-limit="9">
  <fetch resource="compat_posts" as="temporary_posts" source="filtered" limit="9"/>
  <let name="lead_post" value="temporary_posts|first" data-rm-post-count="1"/>
  <let name="remaining_posts" value="temporary_posts|slice:1:9" data-rm-post-count="8"/>
</data_source>
```

`data_source` is more than decorative grouping: transformation logic can process its fetch children and propagate source and filter information. Preserve existing wrapper structure and place the real selection behavior on `fetch`.

Attributes such as `data-rm-friendly-name`, `rm-fetch-limit` and `data-rm-post-count` are editor-facing metadata, not runtime `fetch` attributes. Preserve one on an existing node; never invent one on a new node.

Every authored `data_source` must contain at least one `let` after its `fetch`. Treat the variable named by `fetch as` as an intermediate source result. Do not consume that result directly in later HTML, conditions, loops or component props. Create a `let` for every fetched collection, individual item or derived value that later XML uses, then reference the exact `let name` later.

The `let` name may be descriptive or editor-generated, such as `variable_1`. Prefer a descriptive name when the surrounding layout does not require an editor-generated convention.

When one item is needed from a fetched post list, preserve the query's established source and filter attributes and add the consumer variable with `let`:

```xml
<data_source data-rm-friendly-name="Latest posts" rm-fetch-limit="10">
  <fetch resource="compat_posts" as="latest_posts" source="filtered" limit="10" order="newest"></fetch>
  <let name="variable_1" value="latest_posts[0]" data-rm-post-count="1"></let>
</data_source>
```

Later XML must use `variable_1`, not `latest_posts[0]` or `latest_posts`.

## `fetch`

`fetch` requires:

- `resource`, identifying the loader.
- `as`, naming the intermediate source result in the current scope.

Supported resources in this workflow:

- `compat_posts`, returning a list of processed post mappings.
- `compat_current_post`, returning one processed current-post mapping when a current post exists.

```xml
<fetch resource="compat_posts" as="posts" source="frontpage" limit="6"/>
<fetch resource="compat_current_post" as="post"/>
```

Fetch forwards its remaining attributes and relevant child nodes to the corresponding post handler. Read the post query section below before choosing non-trivial sources, filters, ordering, exclusions, pagination or processing options. Keep fetch selection minimal and perform consumer-facing shaping with `let`; nested post modifiers can change the returned payload.

## `let`

`let` stores the result of a bare Skeleton expression:

```xml
<let name="featured" value="posts|first"/>
<let name="remaining" value="posts|slice:1:6"/>
```

The required attributes are exactly `name` and `value`. Do not substitute `var_name`, `var` or `id` for `name`.

An existing layout may carry backend-assigned metadata such as `data-rm-post-count` or `data-rm-ld-id` on `let` and other nodes. The platform attaches these to saved nodes; they are not authoring attributes. Preserve one exactly when a node you are editing already has it. For a brand-new node, leave these attributes out entirely rather than inventing a value.

Incorrect, because the attribute name is wrong and the value uses a bracket range:

```xml
<let var_name="stacked_posts" value="props.posts[1:4]"></let>
```

Correct:

```xml
<let name="stacked_posts" value="props.posts|slice:1:4"></let>
```

`props.posts[1:4]` is Python slice syntax and does not exist in this language. Use the `slice:start:end` pipe for a range. Bracket indexing accepts only a single literal index (`posts[0]`), never a colon-separated range.

Do not wrap `value` in interpolation braces.

Good:

```xml
<let name="featured" value="posts|first"/>
```

Wrong:

```xml
<let name="featured" value="{{ posts|first }}"/>
```

## Scope and ordering

- `fetch` and `let` expose values after their authored position in the current scope.
- Define data before the markup that consumes it.
- Use a temporary source name for `fetch` and descriptive final `let` names. This separation is required even when the fetch produces only one consumed output.
- Never reference a `fetch as` source directly outside its data-source pipeline; reference the corresponding `let` variable.
- Do not assume a variable defined inside an unrelated component is visible to the caller.
- Caller data passed through `slot_content` remains caller-scoped.

## Passing data forward

Expression:

```xml
{{ featured.headline }}
```

Condition:

```xml
<if condition="featured and remaining">...</if>
```

Loop:

```xml
<for_each in="remaining" item="post">...</for_each>
```

Component data prop:

```xml
<create_element type="article_list" items="remaining"/>
```

Data props receive bare expressions; string-like props use interpolation when needed. The component name and prop in the example are illustrative; use the values from the component file you read. Read `rebelmouse-post-rendering` when the fetched values are post mappings and you must choose between component and custom rendering.

## Post query reference

Use these attributes on `fetch resource="compat_posts"` or `fetch resource="compat_current_post"`. Preserve working queries and add only attributes required by the request.

### Common `compat_posts` shape

```xml
<fetch
  resource="compat_posts"
  as="posts"
  source="filtered"
  limit="6"
  from_tags="science"
  from_types="article"
  order="newest"
/>
```

Core attributes are `source` and `limit`. Common optional controls include `source_site`, `section_url`, `source_id`, `source_unique`, `without_current`, `without_posts`, `ids`, `page_param`, `format`, `use_smart_keep_reading` and `cache_ttl_in_seconds`.

### Source modes

- `frontpage`: site frontpage or default collection.
- `filtered`: direct filter-driven selection; it resolves against the parent site context.
- `current_page`: follows tag or search context and otherwise behaves like a default page source. Search context defaults the phrase and relevance ordering.
- `collection`: profile or community-page collection. Do not use it merely because the current page is a normal section page.
- `saved`: saved posts on the current site.
- `river`: user river feed; requires `user_id`.
- `stream`: stream-backed loading using `stream_id`, or an inline `bucket` with supported period settings.
- `search`: existing named search; requires `search_id`.
- `multi`: combines nested `source` children.

Multi-source example for a bare fetch:

```xml
<fetch resource="compat_posts" as="posts" source="multi" strategy="fallback" limit="8">
  <source name="frontpage" limit="4"/>
  <source name="filtered" from_tags="featured" limit="4"/>
</fetch>
```

Supported multi strategies are `fallback`, `max-limit` and `mutually-exclusive`. Use `max-limit` when nested sources carry their own limits. Inside a `data_source`, the `<source>` children are siblings of `<fetch>` as described above.

### Site and section targeting

`source_site` supports `current_site` and `parent_site`, but source modes may normalize it:

- `filtered` uses `parent_site`.
- search-backed `current_page` uses `parent_site`.
- `collection` and `saved` resolve toward `current_site`.

Use `section_url` for section-path targeting. Preserve the form already used by the site when possible.

### Pagination, inclusion and exclusion

- `limit`: maximum requested results.
- `page_param`: reads a page number from a query parameter and defaults invalid or missing values to page one.
- `source_unique`: controls duplicate handling; omit unless needed.
- `without_current="true"`: excludes the current post when it exists.
- `without_posts`: comma-separated post IDs to exclude.
- `ids`: comma-separated post IDs to include in filtered loading.

```xml
<fetch
  resource="compat_posts"
  as="related"
  source="filtered"
  without_current="true"
  limit="4"
/>
```

### Ordering

Supported practical `order` values include:

- `newest`
- `oldest`
- `manual`
- `title`
- `none`
- `relevance`
- `similarity`
- `page-views`
- `modified-at`

Use `order_reverse` only with an order that supports reversal.

For `order="page-views"`, provide `order_period`, such as `lifetime`, `1d`, `3d`, `24h`, `30m` or another supported duration.

For `order="relevance"`, `order_decay-speed` may tune decay. Do not add it to unrelated order modes.

Shuffling uses `shuffle="true"` and optional `shuffle_population_size`.

### Time filtering

Relative time controls include `period`, or `interval` plus `unit`. Additional controls include `published_before_period` and `published_before_current_post`.

```xml
<fetch resource="compat_posts" as="recent" period="7d" limit="10"/>
```

Exact boundaries use `published_after` and `published_before` with `YYYY`, `YYYY-MM`, `YYYY-MM-DD` or `YYYY-MM-DD HH:MM:SS` values. Preserve existing boundary suffix behavior such as `)` or `]`; do not introduce it without a concrete need.

### Common filters

Search:

- `phrase`
- `index`

Post types:

- `from_types`
- `from_types_other_than`

Common types include `image`, `video`, `event`, `place`, `recipe`, `article`, `product`, `how-to` and `special`.

Statuses:

- `from_statuses`
- `from_statuses_other_than`

Authors and communities:

- `from_authors`, `from_authors_other_than`
- `from_authors_of_current_post`, `from_authors_of_current_post_other_than`
- `from_communities`, `from_communities_other_than`
- `from_communities_of_current_post`, `from_communities_of_current_post_other_than`

Tags:

- `from_tags`, `from_tags_other_than`
- `from_regular_tags`, `from_regular_tags_other_than`
- `from_primary_tags`, `from_primary_tags_other_than`
- corresponding `*_of_current_post` and `*_of_current_post_other_than` forms
- `tag_slug`

Sections:

- `from_sections`, `from_sections_other_than`
- `from_regular_sections`, `from_regular_sections_other_than`
- `from_primary_sections`, `from_primary_sections_other_than`
- corresponding current-post forms
- `exclude_section`, `exclude_sections`
- `from_sections_mode`, using `any` by default and `all` only for intentional intersection behavior

Section values may be slugs or paths. `home` and `__home__` are special aliases.

Advanced AI, request, clusterizer and permission attributes exist, but they are not a safe default authoring surface. Use them only when the existing layout establishes the required contract.

### Payload processing

`format` and `use_smart_keep_reading` can alter returned post mappings without changing selection. Nested post-modifier children can also transform results. Do not add these options merely to retrieve posts.

### `compat_current_post`

```xml
<fetch resource="compat_current_post" as="post"/>
```

Use only where a current post exists. Relevant optional attributes include `format` and `use_smart_keep_reading`; both can change the processed result. The returned mapping is processed current-post data, not guaranteed to be the untouched raw page-context payload.

### Post query final rules

- Start with the smallest query that expresses the intended source.
- Do not combine filters whose interaction is unclear.
- Preserve established site-specific query patterns.
- Treat advanced remote-request or AI query attributes as opt-in behavior.
- Shape results with `let` after fetching rather than duplicating selection logic.

## Iteration with `for_each`

Use `for_each` to render child nodes once for every item in a collection:

```xml
<for_each in="posts" item="post">
  <article data-index="{{ index }}">
    <h2>{{ post.headline }}</h2>
  </article>
</for_each>
```

`for_each` has three parts:

1. `in` resolves a Skeleton expression to an iterable value.
2. `item` names the current item.
3. Each iteration opens a child scope containing the item and direct loop metadata, then renders the node's children.

The loop node itself is control flow and does not render a wrapper element.

Required attributes:

- `in`: a bare Skeleton expression resolving to an iterable.
- `item`: the variable name for the current item.

The only authoring attributes are `in` and `item`. Do not substitute another templating language's loop names such as `items` or `as`.

Incorrect:

```xml
<for_each items="secondary_posts" as="post">...</for_each>
```

Correct:

```xml
<for_each in="secondary_posts" item="post">...</for_each>
```

Do not wrap `in` in `{{ ... }}`:

```xml
<for_each in="posts|slice:0:5" item="post">...</for_each>
```

Strings and bytes are not valid collections even though they can be iterated in ordinary programming languages. Lists, tuples, mappings and other non-string iterable values are supported.

An existing node may carry a backend-assigned `data-rm-ld-id`; preserve it exactly if a node you edit already has one, but never invent a value for a newly authored `for_each`.

### Iteration scope and loop metadata

Every iteration exposes:

- The current item under the name declared by `item`.
- `index`: zero-based loop index.
- `count`: the total number of items in the collection. It is the same value on every iteration, not a per-iteration counter.
- `first`: true for the first iteration.
- `last`: true for the last iteration.
- `even`: true for even iterations.
- `odd`: true for odd iterations.

These are direct variables. Do not invent `loop.index`, `loop.first` or another `loop.*` wrapper.

`count` is the collection's total size, so a "3 of 12" label reads both values directly. Do not derive the total with a separate `let name="total" value="posts|length"` before the loop; that duplicates what `count` already provides.

```xml
<for_each in="posts" item="post">
  <div class="item item--{{ 'even' if even else 'odd' }}">
    <span>{{ index + 1 }} of {{ count }}</span>
    <span>{{ post.headline }}</span>
  </div>
</for_each>
```

Reading `count` as the current position is a confirmed recurring error: because it is the total, every row renders the same number, so a "1 of 12, 2 of 12" list silently becomes "12 of 12" repeated. The current one-based position is always `index + 1`.

The loop can also read values from its outer scope, including page context, fetched data and component `props` when the loop is inside a component definition.

### Conditions inside loops

Conditional branches inside the loop can use both the current item and loop metadata:

```xml
<for_each in="posts" item="post">
  <if condition="first">
    <div class="lead">{{ post.headline }}</div>
  </if>
  <else>
    <div>{{ post.headline }}</div>
  </else>
</for_each>
```

Remember that `condition` itself accepts no pipe and no bracket index.

### Nested loops

Nested loops are supported. Use distinct item names:

```xml
<for_each in="sections" item="section">
  <for_each in="section.posts" item="post">
    <div>{{ section.name }}: {{ post.headline }}</div>
  </for_each>
</for_each>
```

The inner loop shadows the direct metadata names `index`, `count`, `first`, `last`, `even` and `odd`. Outer item variables remain available when their names differ. If inner markup needs outer loop metadata, derive and name the required outer value with `let` before entering the inner loop rather than relying on a nonexistent namespaced loop object.

### Empty and invalid values

- An empty iterable renders no child nodes.
- A missing value commonly resolves to a non-iterable and should be guarded or defaulted before iteration.
- A non-iterable value is an authoring error, not a one-item collection.

When explicit empty-state markup is required, branch before the loop:

```xml
<if condition="posts">
  <for_each in="posts" item="post">...</for_each>
</if>
<else>
  <div>No posts available.</div>
</else>
```

### Data and component boundaries

- Fetch and shape the collection before the loop.
- Use distinct item names in nested loops.
- Add an explicit conditional when an empty state must render.
- Pass a data prop as a bare expression:

```xml
<for_each in="posts" item="post">
  <create_element type="article_card" item="post"/>
</for_each>
```

Confirm that `item` is a declared `data` prop on the component file you read.

## Page context

Use `page` as the primary normalized current-page object. Some renders expose the same helper as `current_page`; prefer `page` for new expressions and preserve `current_page` where it is already established.

### Context layers

Page rendering has three relevant layers:

1. Normalized helpers such as `page`, `user` and `cdn`.
2. Raw page-specific values stored in `page.context_params`.
3. Additional top-level values injected by the renderer, components or `context_data`.

Use normalized helpers for layouts shared across page types. Use `page.context_params` when the exact raw page payload matters. Do not assume every top-level value came from page context.

### Common render values

Normal page renders commonly expose:

- `page`, `user` and `cdn`.
- `global_settings`.
- `device` plus `is_mobile`, `is_tablet` and `is_desktop`.
- `path_params` and `getparams`.
- `exclude_post_ids`.
- `cur_year`.
- `is_authenticated`.

Treat availability as render-context dependent in an unusual endpoint or partial render. Preserve established guards.

### Stable `page` surface

General properties:

- `page.href`
- `page.path`
- `page.context_params`
- `page.page_type`
- `page.current_ts`
- optional `page.sharing_data`

Page flags:

- `page.is_post_page`
- `page.is_search_page`
- `page.is_section_page`
- `page.is_tag_page`
- `page.is_home_page`
- `page.is_writer_page`
- `page.is_community_page`
- `page.is_author_page`
- `page.is_custom_page`
- `page.is_simple_page`
- `page.is_404_page`

Normalized content:

- `page.post`: post helper on post pages, otherwise absent or null-like.
- `page.section`: section mapping on post and section pages.
- `page.sections`: section list, or an empty list where not applicable.
- `page.search_phrase`: normalized search phrase on search pages.
- `page.author`: author mapping on relevant post or profile pages.
- `page.community`: community mapping on relevant post or profile pages.
- `page.authors`: author ID list, not a list of full author mappings.
- `page.tags`: normalized tag-mapping list.
- `page.tag`: context-dependent display value; do not treat it as a uniform tag object.
- optional `page.particle` on post pages.

### Page-family guide

| Page family | Detect with | Useful normalized values | Common raw values |
|---|---|---|---|
| Home | `page.is_home_page` | shared page helpers | no required page-specific payload |
| Post | `page.is_post_page` | `page.post`, `page.author`, `page.community`, `page.section`, `page.sections`, `page.tags`, `page.particle` | `post`, `post_page`, `post_basename` |
| Section | `page.is_section_page` while not author or community profile | `page.section`, `page.sections` | `subpage`, `is_section_tag`, `sitename`, `parent_id` |
| Tag | `page.is_tag_page` | `page.tags` | `tag`, `tag_name`, `tag_title`, `tag_record` |
| Search | `page.is_search_page` | `page.search_phrase` | `search_phrase`, `post_page`, `post_basename` |
| Author profile | `page.is_author_page` | `page.author`, `page.authors`; section helpers on profile sections | profile and subpage values |
| Community profile | `page.is_community_page` | `page.community`, `page.authors`; section helpers on profile sections | profile and subpage values |
| Simple layout page | `page.is_simple_page` and `layout_name` exists | general page helpers | `layout_name`, `block_name`, `skeleton`, `template_name`, `parent_id` |
| Skeleton simple page | `page.is_simple_page`, no `layout_name`, and `skeleton` exists | general page helpers | `skeleton`, `template_name`, `parent_id` |
| Not found | `page.is_404_page` | general page helpers | no required post, section, tag or search payload |

Profile pages reuse frontpage or section semantics. Use `page.is_author_page` and `page.is_community_page` for profile identity rather than interpreting every frontpage-like context as the site homepage.

### Tags and sections

`page.tag` varies by page type: it may be a primary tag title, a tag-page title or a section-derived tag-like object. Prefer:

- `page.tags` when a consistent tag-object list is needed.
- `tag_title` and `tag_name` on a known normal tag page.
- `page.section` for structural section information, including section-tag contexts.

Raw section and tag payloads may contain many compatibility keys. Do not assume an optional raw key exists merely because it exists on another site or page family.

#### Confirmed `page.section` properties

The normalized `page.section` mapping exposes these confirmed keys:

- `id`: section ID.
- `path`: section path.
- `slug`: section slug.
- `title`: section display title. Use `page.section.title`, not an inferred `page.section.name`.
- `url`: section URL value supplied by the section mapping; it may be relative.
- `full_url`: section full-URL value supplied by the mapping, although its observed value may still be relative.
- `href`: absolute section URL.
- `absolute_url`: absolute section URL.
- `extras`: section extras mapping; it may be empty.
- `about_html`: section description or about content as HTML. Use this instead of an inferred `page.section.description`.
- `meta_title`: optional metadata title; it may be null-like.
- `header_image_id`: optional header-image asset ID.
- `url_header_image`: optional rendered header-image URL.

Prefer `title` for the visible section name, `about_html` for the section description, and `href` or `absolute_url` when an absolute link is required. Guard optional and null-like values before rendering them. Do not invent aliases such as `name`, `description` or `header_image_url`.

There is no standalone `section` variable in scope on a section page. The section mapping exists only nested under `page.section`; dropping the `page.` prefix is not a shorthand, it is a reference to a variable that does not exist and renders empty.

Incorrect:

```xml
<h1>{{ section.title }}</h1>
```

Correct:

```xml
<if condition="page.is_section_page and page.section">
  <h1>{{ page.section.title }}</h1>
</if>
```

Ordinary interpolation escapes HTML. When `about_html` must render as trusted section HTML rather than visible markup text, use the trusted-HTML node and guard the value first:

```xml
<if condition="page.is_section_page and page.section and page.section.about_html">
  <dangerously_set_inner_html>
    <div>{{ page.section.about_html }}</div>
  </dangerously_set_inner_html>
</if>
```

### Posts, authors and communities

Prefer normalized properties in shared markup:

```xml
<if condition="page.is_post_page and page.post">
  {{ page.post.headline }}
</if>
```

Treat raw post mappings as broad compatibility payloads. Common fields such as IDs, headlines, URLs, descriptions, media, types, timestamps, authors, communities, tags and sections may be present, but optional fields require guards or an established local pattern.

`page.author` and `page.community` are mappings when relevant. `page.authors` contains IDs. Do not iterate `page.authors` as if each item were a full profile object.

Read `rebelmouse-post-fields` before reading a specific field off `page.post` or a fetched post mapping.

### Safe access rules

Guard the page type and optional object before dereferencing:

```xml
<if condition="page.is_search_page and page.search_phrase">
  <h1>Results for {{ page.search_phrase }}</h1>
</if>
```

```xml
<if condition="page.is_section_page and page.section">
  {{ page.section.title }}
</if>
```

- Prefer `page.*` normalized helpers in shared templates.
- Always keep the `page.` prefix on normalized values such as `page.section`, `page.post`, `page.author`, `page.community` and `page.tags`. A bare `section`, `post`, `author` or similar top-level name is not a valid substitute unless this reference explicitly lists it as a raw top-level value for that page family.
- Use raw top-level values only on a known page family or behind a guard.
- Use `page.context_params.*` when the raw source of a page-specific value must be explicit.
- Do not infer field shape from its name; inspect existing usage when a nested field matters.

## Final rules

- Follow `fetch` then `let` then consume. Never consume the intermediate `fetch as` source directly.
- Every `data_source` has at least one `let` after its `fetch`.
- Use `name` and `value` on `let`; use `in` and `item` on `for_each`.
- Use bare expressions in `value`, `in` and data props; use interpolation only for rendered values.
- Use `slice:start:end` for ranges; never put a colon inside brackets.
- Treat `count` as the collection total and `index + 1` as the position.
- Guard page-specific and optional values before dereferencing them.
