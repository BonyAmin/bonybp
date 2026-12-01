---
name: rebelmouse-posts-element
description: Style or explain an existing RebelMouse Posts element, including posts and current_post nodes. Use before writing CSS selectors for a Posts element's rendered output, or when explaining its DOM, lead-image variants, element markup, load-more, pagination, carousel, or style_* attributes.
---

# RebelMouse Posts Element

A Posts element is configured in layout XML and rendered by the server. Its DOM never appears in the layout XML, so selectors must come from this reference, not from the XML node or its attribute names.

This skill covers styling and explaining existing Posts elements. Add a new `<posts>` node only when the user explicitly asks for the built-in element and its attribute contract is verified; otherwise prefer a `fetch`-based feed with authored markup and confirm post fields with `rebelmouse-post-fields`. Do not use this skill as a general authoring guide.

## Recognize the element

In an HTML wrapper a Posts element is a `posts` node:

```xml
<posts source="filtered" limit="6" layout_columns="3" element_classes="latest-news"
       all_element_order="section,headline,date" layout_section="bottom"
       layout_headline="bottom" layout_date="bottom" layout_all_image_crop="16x9"
       use_tag_image_for_lead_media="true"/>
```

- A `current_post` node, or a `posts` node with `source_url="current_post"`, renders the same markup for the page's own post, with the differences listed under Current post.
- `fetch resource="compat_posts"` is not a Posts element. It only loads data and renders nothing; style its authored markup from the file itself.
- When several Posts elements exist and the request does not say which one, identify it by `headline_text`, `element_classes`, its source attributes or its position. Ask one focused question only if it stays ambiguous.

## Rendered skeleton

```html
<div class="mb-2 latest-news" id="sHome_0_1_0_2">
  <div class="module-headline">
    <h1 class="module-headline__text h1">Latest news</h1>
  </div>

  <div class="posts-custom posts-custom-section section-holder clearfix"
       data-format="posts-custom" data-has-more="true"
       data-attr-layout_columns="3" data-attr-element_classes="latest-news">
    <div class="posts-wrapper clearfix">
      <div class="widget tag-TAG-SLUG post-section--SECTION-PATH" elid="POST-ID" data-category="SECTION TITLE">
        <article elid="POST-ID" class="clearfix TYPE-article sm-mb-1 quality-MD post-POST-ID" data-category="PRIMARY SECTION">
          <div class="row px10">
            <div class="rm-col-left col" style="width:50%;">
              <div class="widget__body clearfix sm-mt-1">LEFT ELEMENTS</div>
            </div>
            <div class="rm-col-center col sm-mb-1" style="width:50%;">
              <div class="widget__body clearfix sm-mt-1">TOP ELEMENTS</div>
              <div class="widget__head">
                <a href="POST-URL" aria-label="HEADLINE">
                  LEAD IMAGE
                </a>
                <div class="widget__body clearfix sm-mt-1">OVER ELEMENTS</div>
              </div>
              <div class="widget__body clearfix sm-mt-1">BOTTOM ELEMENTS</div>
            </div>
            <div class="rm-col-right col" style="width:50%;">
              <div class="widget__body clearfix sm-mt-1">RIGHT ELEMENTS</div>
            </div>
          </div>
          <script type="application/json" id="post-context-POST-ID" class="post-context post-context-POST-ID">...</script>
        </article>
      </div>
    </div>
  </div>

  <div class="btn button-load-more next-page-wrapper hidden action-btn">Load more</div>
  <div class="arrow-link">
    <a class="arrow-link__anchor" href="..."><span>More news</span></a>
  </div>
</div>
```

Structure rules:

- The wrapper carries `mb-2` plus `element_classes`; its `id` is generated.
- A `.widget__body` is emitted only for a position that holds at least one element, and an element renders only when the post has that data. Elements inside a position follow `all_element_order`.
- `.widget__body` has no class naming its position. Select by the element's own class. Use position context only for Over (`.widget__head .widget__body`) and the side columns (`.rm-col-left`, `.rm-col-right`).
- A post without a lead image or lead video has no `.widget__head`; its Over elements render as an ordinary `.widget__body` in the center column, not overlaid.
- With Hide Image (`layout_remove_image`) `.widget__head` still renders, holding only the Over elements.
- Column widths are inline `style="width:N%"`, computed from the columns in use and `layout_image_column_width`.
- Pagination renders before the posts wrapper when `pagination_position="top"` and after it when `pagination_position="bottom"`.
- Every load-more page inserts another complete `div.posts-custom` block after the first.

## Lead image variants

Inside `.widget__head > a`, the image markup depends on settings and on each post's saved crops, so one list can mix variants:

- `use_tag_image_for_lead_media="true"` with a stored size: `<img class="rm-lazyloadable-image" type="lazy-image" src="data:image/svg+xml,..." data-runner-src="..." width="..." height="..." alt="..."/>`. On the current post, or the first post with `force_preload_tag_and_lead_image_loading`, it is `<picture><source srcset="..."/><img class="rm-lazyloadable-image rm-hero-media" fetchpriority="high" .../></picture>`.
- `use_tag_image_for_lead_media="true"` without a stored size: `<div class="widget__img rm-crop-RATIO"><span class="rm-crop-spacer"></span><img class="widget__img--tag" type="lazy-image" data-runner-src="..." style="object-fit: cover;" alt="..."/></div>`.
- Older elements: a background-image div, `<div class="widget__image crop-RATIO" role="img" aria-label="..." style="padding-bottom:N%;" data-runner-img-hd="...">`, containing a `.lazyload-placeholder` spinner while loading.
- Video, when Show Video When Available is on and the post has a video: `.rm-widget-image-holder.rm-video-crop-RATIO.rm-video-PROVIDER` holding the preview image, an `a.widget__play.js-show-video` play button and a `<template>` with the iframe. An `.mp4` lead video without an image renders `.widget__video.crop-RATIO > video.rm-hero-media`.

`RATIO` is the configured crop (`16x9`, `3x2`, `1x1`, `3x1`, `2x1`), a stored pixel size such as `1280x720`, or `custom`, so never enumerate crop classes to reach the image. Lazy images start with a placeholder `src` and a real `data-runner-src`, so never select on `src`. To style every variant, target `.widget__head img` plus `.widget__image`.

## Elements

The key is the `layout_{key}` or `all_element_order` name; the caption is what the layout editor shows.

| Key (caption) | Rendered markup |
|---|---|
| `headline` (Headline) | `<h1 class="widget__headline h1"><a class="widget__headline-text" href="..." data-type="text">...</a></h1>`. The link is a `span.widget__headline-text` on the current post or with `disable_a_tag`, and custom posts add `custom-post-headline`. Tag defaults to `h1`, `h2` when the site uses h2 headlines, or `layout_all_headline_tag`. The tag name is repeated as a class. |
| `subheadline` (Sub Headline) | `<div class="widget__subheadline"><h2 class="widget__subheadline-text h2" data-type="text">...</h2></div>`. Tag default `h2`, `h3` with h2 headlines, or `layout_all_subheadline_tag`. |
| `section` (Primary Section) | `<a class="widget__section js-load-brick-on-click" href="...">Section</a>`; a `span` for an unlisted section. |
| `author` (Author) | `<div class="social-author clearfix">` with, per author, `.social-author__avatar.image > .cover-all.image`, `a.social-author__name`, optional `.social-author__bio`, then `span.author-badge` items. |
| `main_author` (Main Author) | `<div class="main-author clearfix">` with `.main-author__avatar`, `a.main-author__name`, optional `.main-author__bio` for the first author only. |
| `date` (Date) | `<div class="social-date"><span class="social-date__text">...</span></div>` |
| `date_modified` (Date Modified) | `<div class="social-date-modified"><span class="social-date-modified__text">...</span></div>` |
| `body` (Post Body) | `<div class="body js-expandable clearfix js-listicle-body css-listicle-body-POST-ID"><div class="body-description">...</div></div>`. When the post is longer than its teaser and Show Full Post Body is off, `.body-description` holds `.widget__brief`, `.js-appear-on-expand` and `.widget__show-more` with `.show-more` / `.show-less`. |
| `photo_credit` / `photo_caption` | `<div class="photo-credit">`, `<div class="photo-caption">` |
| `tags` (Tags) | `<div class="tags"><a class="tags__item" href="...">...</a>...</div>` |
| `primary_tag` (Primary Tag) | `<div class="post-tags-primary"><a class="post-tags-primary-link" href="...">...</a></div>` |
| `all_sections` (Sections) | `<div class="all-related-sections"><a href="...">...</a>...</div>` |
| `post_shares` (Post Shares) | `<div class="widget__shares share-panel">` with one `button.share` per provider (`share-fb`, `share-tw`, `share-email`, ...) holding an `i.fa` icon. Buttons after the separator are wrapped in `span.hide-button` and revealed by `button.share-plus`. |
| `badges` / `badges_sponsored` | `.badge-list-normal` / `.badge-list-sponsored`, each with `a.badge > img.badge-image`, `.badge-name`, `.badge-description`. |
| `snark_line` (Snark Line) | `<div class="snark-line">` |
| `page_views` / `time_to_read` / `words_count` | `<div class="page-views">`, `<div class="time-to-read">N min read</div>`, `<div class="words-count">N words</div>` |
| `community_name` | `<div class="community-name-wrapper clearfix"><a class="community-name">...</a></div>` |
| `source_link` | `a.color-inherit > .source-link` with `.source-link__favicon`, `.source-link__left-text`, `.source-link__right-text`. |
| `follow_button` / `like_button` / `collection_button` / `community_comments` | `.follow-button`, `.like-button`, `a.collection-button`, `.community-comments-wrp`, filled by runtime scripts. |
| `product_prices` / `product_vendor` / `product_buy_link` | `.widget__product-price`, `.widget__product-vendor`, `.widget__product-buy-link > a.widget__product-buy-link-btn`. |
| `custom_field_NAME` / `site_field_NAME` | `<div class="custom-field-NAME">`, where underscores in the name become hyphens. |

## Current post

For `current_post`, or `posts` with `source_url="current_post"`:

- The card is `div.widget.post-partial` with no `elid`.
- The headline is `span.widget__headline-text`, and the image is not wrapped in a link.
- The lead image is not lazy-loaded; its `<img>` variants add `rm-hero-media`, and the `<picture>` variant adds `fetchpriority="high"`.
- The body adds a `span.js-scroll-trigger` and `div#utm_campaign` before `.body`.

Everything else matches the skeleton.

## Hooks: what to target and what to avoid

Target:

- `.{element_classes}` on the element wrapper. This is the Custom Container Class setting and the only stable hook for a single Posts element.
- The structural classes in the skeleton and element table.
- `.widget.tag-{tag-slug}` and `.widget.post-section--{section-path}` for per-tag or per-section variations. A subsection path keeps its inner slash, so `post-section--news/politics` must be written `.post-section--news\/politics` in CSS.
- `.posts-custom[data-attr-{setting}="..."]` for variations by setting.

Never target:

- The wrapper `id` (`s{Block}_{n}_{n}...`). It is generated from the node's position in the stored layout and changes whenever anything above the element moves.
- `quality-{SD|MD|HD}`, `post-{id}`, `elid`, `data-attr-posts_id`, `data-attr-node_id` and `data-attr-layout_quality`. These are generated or per post.
- Classes added at runtime, such as `rm-stats-tracked` on cards and links, and the `script.post-context` that closes every `article`. Keep it out of `article > :last-child` and grid-item logic.

Never rename, remove or repurpose:

- `js-*` classes, `elid`, `data-*` attributes, `type="lazy-image"` and the `hidden` class on load-more controls. Runtime scripts depend on them.

## Settings and their markup

When a request maps exactly to one of these settings, change the attribute on the existing node instead of imitating it with CSS. Preserve every other attribute. Check for device-prefixed overrides of the same setting (`layout_mobile_...`, `layout_tablet_...`, `layout_desktop_...`, `layout_all_...`), which win on that device.

| Setting | Attribute and values | Markup effect |
|---|---|---|
| Element position | `layout_{key}` = `top`, `over`, `bottom`, `left`, `right`; absent means hidden | Which `.widget__body` or column holds the element. |
| Element order | `all_element_order` (comma list; `mobile_element_order` etc. per device) | Order inside each position. |
| Columns of Stories | `layout_columns` = `1` to `4` | `data-attr-layout_columns`; default grid below. When `limit` is absent it also sets how many posts render. |
| Default Image Aspect Ratio | `layout_all_image_crop` (`layout_{device}_image_crop`) | `rm-crop-{ratio}` or `crop-{ratio}` and the requested image size. |
| Hide Image | `layout_remove_image` | No image inside `.widget__head`. |
| Use Image Tag for Lead Media | `use_tag_image_for_lead_media="true"` | `<img>` variants instead of the background `.widget__image`. |
| Image Column Width (%) | `layout_image_column_width` | Inline width of `.rm-col-center`. |
| Vertical / horizontal separation | `layout_vertical_separation`, `layout_horizontal_separation` (px) | ID-scoped CSS for `.widget` bottom margin and `article` side margins. |
| Headline / subheadline tag | `layout_all_headline_tag` (`h1` to `h6`), `layout_all_subheadline_tag` (`h1` to `h6`, `p`, `div`) | Tag names. |
| Disable links | `disable_a_tag` | Headline becomes a `span`; image loses its `<a>`. |
| Headline Text | `headline_text` | `.module-headline` title. |
| Custom Container Class | `element_classes` | Classes on the element wrapper. |
| Load more | `load_more` = `button`, `scroll`, `lazy-load`, `lazy-button`, `lazy-hover` | Load-more control after the list; label from `load_more_button_text`. |
| Pagination | `pagination_position` = `top`, `bottom` | `.pagination-container > nav.pagination-wrapper` with `a.previous-label`, `p.current-label`, `a.next-label`. |
| Footer link | `link_text`, `link_href` | `.arrow-link > a.arrow-link__anchor`. |
| Legacy carousel | `layout_carousel` / `layout_all_carousel` | Slick slider on `.posts-wrapper`: `.slick-list`, `.slick-track`, `.slick-slide`, `.slick-arrow` (`.slick-prev`, `.slick-next`), `ul.slick-dots`. |

Load-more variants: `button` renders `div.btn.button-load-more.next-page-wrapper.hidden.action-btn`, and the runtime removes `hidden` while more posts exist. `scroll` renders `div.infinite-scroll-wrapper.next-page-wrapper`, and the lazy options render `div.wrapper-lazy-loading.next-page-wrapper` variants.

## Default CSS to expect

The site's base stylesheet already styles every Posts element. Its colors and fonts are theme tokens, and its `rem` values assume the theme root font size, 10px by default.

- `.posts-wrapper` is an inline-block grid with `font-size: 0; line-height: 0`. Each `.widget` is `display: inline-block; width: 100%; margin-bottom: 20px`. `article` restores font size and line height.
- `.posts-wrapper::after` is a spacer with `margin-bottom: -20px`, and `.clearfix` adds `::before` / `::after` table pseudo-elements.
- With 2 to 4 columns, `.widget` widths are 50%, 33.33% and 25% at `min-width: 768px`; `article` gets `margin: 0 10px`; `.posts-wrapper` gets `margin: 0 -10px`.
- `.row` has `overflow: hidden` and negative bottom margins; `.row.px10` adds `margin: 0 -10px` with `padding: 0 10px` on its columns; `.col` floats with bottom margins of 20px, or 40px from 768px.
- Children of `.widget__body` (`.sm-mt-1`) get `margin-top: 10px`.
- Over elements (`.widget__head .widget__body`) are absolutely positioned at the bottom of the image with a dark gradient, and their headline, subheadline and author text is white.
- Headline links take the hover color through `.widget:hover .widget__headline a`. Dates are gray at 1.4rem, and author avatars are 30px circles floated left.
- The element title `.module-headline__text` is bold at 3rem, or 3.6rem from 768px, in the theme's secondary color.

## Writing CSS for a Posts element

1. Scope. Use the element's `element_classes`. If it is empty, or shared with elements that must not change, add a descriptive, page-unique kebab-case class to that node's `element_classes`, space-separated after any existing value, and scope to it. Use bare `.posts-custom` only when the user wants every Posts element on the page changed.
2. Specificity. Page CSS and the base stylesheet share one cascade, so do not depend on source order. Start selectors with the scope root `.{element-class} .posts-custom.section-holder` (0-3-0). With the target class appended, it outranks the strongest base rules: `.posts-custom[data-attr-layout_columns="3"] .widget` (0-3-0), `.posts-custom .widget__head .widget__headline` (0-3-0) and `.widget:hover .widget__headline a` (0-3-1).
3. When you set a headline color, set its hover color too. The scoped color otherwise also replaces the theme's hover color.
4. Target classes, not tags. The headline tag varies and defaults to `h1`, so global `h1` rules and `.h1` classes also reach teaser headlines. Style `.widget__headline-text` for the text and `.widget__headline` for the block.
5. Inline styles (column widths, `padding-bottom` crop spacers, `object-fit: cover`) beat any selector. Change the setting when one exists; otherwise `!important` on just that property is the justified exception.
6. `style_*` attributes and the separation settings compile to rules on the generated wrapper id, which outrank class selectors. See Styles-panel attributes before overriding a property they set.
7. Load more: every loaded page is a new `.posts-custom` block, so grids and `:first-child` / `:nth-child` patterns restart per page. Reset a first-post treatment for later pages with `.{element-class} .posts-custom.section-holder ~ .posts-custom .widget:first-child`, placed after the rule it resets.
8. Load-more controls are hidden with `.hidden { display: none !important; }` until the runtime confirms more posts. Never set their `display` with `!important`, and scope a custom `display` to `:not(.hidden)`.
9. The server picks element positions, order and crops by request device (mobile, tablet, desktop), not viewport width. Use the product breakpoints unless the repository establishes others: mobile up to 767px, tablet 768 to 1023px, desktop from 1024px.
10. Put the CSS in the layout's CSS wrapper, or in the component CSS file when the Posts element sits inside the component.

When the settings cannot produce the requested grid, convert `.posts-wrapper` and neutralize the inline-block rules. If the node sets `layout_vertical_separation` or `layout_horizontal_separation`, remove those attributes, because their ID-level margins would stack with `gap`:

```css
.latest-news .posts-custom.section-holder .posts-wrapper {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  margin: 0;
}
.latest-news .posts-custom.section-holder .posts-wrapper::before,
.latest-news .posts-custom.section-holder .posts-wrapper::after {
  content: none;
  display: none;
}
.latest-news .posts-custom.section-holder .widget {
  width: auto;
  margin: 0;
}
.latest-news .posts-custom.section-holder article {
  margin: 0;
}
@media (max-width: 767px) {
  .latest-news .posts-custom.section-holder .posts-wrapper {
    grid-template-columns: minmax(0, 1fr);
  }
}
```

## Styles-panel attributes

The layout Styles panel stores each value as a node attribute:

`style_{target}_{device}_{state}_{property}="value"`, for example `style_post-headline_all_hover_color="#c00"`.

- `device`: `all`, `mobile` up to 767px, `tablet` 768 to 1023px, `desktop` from 1024px.
- `state`: `default`, `hover`, `focus`, `active`, `first-child`, `last-child`, `before`, `after`.
- Each rule compiles to `#{generated wrapper id} {selector}`.

Common targets, with the panel caption and the selector that follows the wrapper id:

| Target (caption) | Selector |
|---|---|
| `post-wrapper` (Container) | the wrapper itself |
| `headline-wrapper` / `headline-text` | `.module-headline` / `.module-headline__text` |
| `post-widget` (Post Container) | `.widget` |
| `post-widget-article` (Post) | `.widget article` |
| `post-media-wrapper` | `.widget .widget__head` |
| `post-image` | `.widget .widget__image` (`post-img-wrapper`: `.widget__img`; `post-img-tag`: `.widget__img--tag`) |
| `post-body` | `.widget .widget__body` |
| `post-headline-wrapper` / `post-headline` | `.widget__headline` / `.widget .widget__headline-text` |
| `post-subheadline-wrapper` / `post-subheadline` | `.widget__subheadline` / `.widget__subheadline-text` |
| `post-section` | `.widget__section` |
| `post-date` / `post-date-text` | `.social-date` / `.social-date__text` |
| `post-social-author`, `-avatar`, `-name`, `-bio` | `.social-author`, `.social-author__avatar`, `.social-author__name`, `.social-author__bio` |
| `post-main-author`, `-avatar`, `-name`, `-bio` | `.main-author`, `.main-author__avatar`, `.main-author__name`, `.main-author__bio` |
| `post-tags` / `post-tags-link` / `post-tags-primary-link` | `.tags` / `.tags .tags__item` / `.post-tags-primary-link` |
| `post-caption` / `post-credit` | `.photo-caption` / `.photo-credit` |
| `post-load-more` / `post-footer-link` | `.button-load-more` / `.arrow-link__anchor` |
| `post-body-text` / `post-body-links` / `post-body-quotes` | `.body` / `.body a` / `.body blockquote` |
| `post-carousel-arrow` / `post-carousel-dots` | `.slick-arrow` / `.slick-dots button` |

Rules:

- Preserve existing `style_*` attributes.
- When the requested change affects a property that a `style_*` attribute already sets for the same target, device and state, change that attribute's value instead of fighting its ID-level rule from CSS. The Styles panel then keeps showing the real value.
- Do not add new `style_*` attributes unless the user asks for the change to go through the Styles panel; write scoped CSS instead.

## Final check

- The target Posts element is identified, and no `posts` or `current_post` node was created.
- Selectors start from a stable `element_classes` scope; none uses the generated wrapper id, `quality-*`, `post-{id}` or a tag name where a class exists.
- Selectors appear in this reference's skeleton, lead-image variants or element table, and cover every lead-image variant the element can render.
- Requests that map exactly to a setting were made by changing that attribute.
- Existing `style_*` values were edited, not overridden.
- Grid changes neutralize the inline-block rules and `.posts-wrapper` pseudo-elements, and account for load-more pages.
- Load-more `display` overrides use `:not(.hidden)` without `!important`, and headline colors define hover.
