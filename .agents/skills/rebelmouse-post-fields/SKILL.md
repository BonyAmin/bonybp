---
name: rebelmouse-post-fields
description: Use before reading any field from a fetched or page post mapping in RebelMouse layout XML. Provides the complete allowlist of usable post fields, the common wrong guesses to correct, the HTML-bearing fields and the fields to avoid.
---

# Skeleton post fields

This skill documents which fields exist on a processed RebelMouse Post object and what each is for. Read it before reading a field off any post-shaped value: a `post` item produced by `compat_posts`, a `compat_current_post` result, a `featured_post` or similarly named item, the normalized `page.post` helper, or a post-shaped component prop.

## This is an allowlist, not a set of examples

This document is the complete list of fields that may be written on a post-shaped value. A field is usable only if it is explicitly named below. If it is not named below, it must not be written, no matter how standard, obvious or minor the guess seems, and regardless of what image, link, author or date field name would make sense in another CMS or templating system.

`post.image_url` is a specific, recurring example of this exact failure and must not recur. There is no `image_url` field, in this document or on the real payload. The only image field is `image`.

Check every field in the file against this list immediately before saving the file. Do not rely on memory from earlier in the task. A field that sounds plausible is still a fabricated field, and it fails silently by rendering empty rather than raising an error.

## Mental model

- A Post object is a broad compatibility mapping produced by the CMS. Real payloads carry well over one hundred keys; most exist for admin tooling, syndication or legacy compatibility and are not meant to drive on-site templates.
- This reference lists the fields that are safe and common to read in authored XML, grouped by purpose, plus a list of fields to avoid. Treat anything not listed here as unverified: confirm it against an actual fetched payload or the component contract you read before relying on it.
- Field availability varies by query, `format`, post type and site configuration. Always guard a field with `if` or `elif` before nested access; never assume presence.
- Several fields duplicate one another: multiple size-specific image URLs, multiple tag or section shapes, multiple date formats. Prefer the canonical field named in each section below instead of picking arbitrarily.

## Do not guess a plausible-sounding field name

Every field written into `condition`, `{{ }}`, a prop or an attribute must come from the lists below, not from a name that merely sounds right. Use the field on the right instead of the wrong guess:

| Wrong guess | Use instead |
|---|---|
| `image_url` | `image` |
| `image_alt`, `alt`, `image_alt_text` | No generic alt-text field exists on the Post object. Guard and fall back to `headline`, or use empty `alt=""` for a decorative image. Only use a specific alt field if it is confirmed present on the actual fetched payload for this site. |
| `title` (for the post's own title) | `headline` |
| `url`, `link`, `permalink` | `post_url` |
| `excerpt`, `summary` | `description` (HTML) |
| `author`, `author_bio` | `roar_authors` (structured) |
| `published_at`, `date`, `timestamp` | `created_ts`, `last_published_ts`, or the pre-formatted `formated_created_ts`, depending on which moment is meant |
| `category` | `sections_info` or `primary_section_info` |

Concrete example of the failure this table exists to prevent. This exact combination has been generated before and must not recur.

Incorrect:

```xml
<a href="{{ featured_post.link }}">
  <img src="{{ featured_post.image_url }}" alt="{{ featured_post.image_alt or featured_post.headline or '' }}" />
</a>
```

Correct:

```xml
<a href="{{ featured_post.post_url }}">
  <img src="{{ featured_post.image }}" alt="{{ featured_post.headline or '' }}" />
</a>
```

If a request needs a field not in this reference or the table above, confirm it against a real fetched payload or the component contract you read before writing it. Do not extend the pattern of an existing field name by adding `_url`, `_alt`, `_text` or a similar suffix to invent one that has not been verified.

## Identity and routing

- `id`: numeric post identifier.
- `post_url`: canonical on-site URL. Prefer this for links; do not use `postLink`, `post_url_compat` or `raw_share_url`, which are legacy duplicates.
- `basename`: URL slug.
- `type`: post format, for example `image`, `video` or `article`.
- `entity_type`: always `post` for post payloads; useful only when a template also handles non-post entities.
- `is_post_page`: true when the current render is a single post page.

## Headline and text content

- `headline`: primary title. Render as plain text.
- `subheadline`: short standfirst or dek. Contains processed HTML; treat it like `description`.
- `page_title`: page-specific title, may differ from `headline` for SEO purposes.
- `description`: main processed teaser or summary HTML.
- `description_split`: `{ before_listicle, after_listicle }`; use it instead of manually splitting `description` when the post contains a listicle. See `rebelmouse-post-rendering` for the full pattern.
- `body`: full processed post body HTML, when the resource and format supply it.
- `brief`: editorial brief, commonly duplicates `description`; confirm before assuming interchangeability.
- `meta_description`, `og_description`: SEO and Open Graph description text, plain string, not HTML.

Text fields whose contract is HTML (`description`, `subheadline`, `body`, `description_split.*`, and listicle item `body` or `description`) must render through `dangerously_set_inner_html` with a child container, never through ordinary `{{ }}` interpolation. Plain fields (`headline`, `page_title`, `meta_description`, `og_description`) use ordinary interpolation. See `rebelmouse-post-rendering` for the node pattern.

## Images

- `image`: canonical source image URL for the post's primary asset.
- `image_id`: asset identifier for the primary image.
- `photo_credit`, `photo_caption`: attribution text for the primary image.
- `image_in_library`: whether the asset lives in the media library.
- `use_cover_image`: whether the post is configured to use its image as a cover or splash image.

A real payload also carries dozens of pre-generated crop URLs (`image600x300`, `image1200x600`, `image1500x2000` and similar), an `image_info` map keyed by the same sizes, and per-context variants (`giant_splash_image`, `teaser_image*`, `social_teaser_image*`). Do not enumerate or hand-pick one of these by pixel dimensions. If the site has a verified image or post-card component, it owns crop selection; pass it the post or the guarded `image`/`image_id` its contract expects, and let the component pick its size.

Do not use `media_html`: it is a pre-rendered `<img>` string meant for legacy non-editable contexts and bypasses the editable image component.

## Author

- `roar_authors`: array of author objects with `id`, `name`, `title`, `avatar`, `profile_href` and similar profile fields. Prefer this for a byline or author card.
- `roar_author_ids`: array of numeric author IDs, without profile detail.
- `community`, `community_id`: set when the post belongs to a community or subsite rather than the main site.

Avoid `banned_author_ids`, `hidden_author_ids` and `already_approved_by`: these are moderation or workflow lists, not display data.

## Sections and tags

- `sections_info`: array of structured section objects (`id`, `title`, `path`, `visibility`, `parent_id`). Prefer this for section links or labels.
- `section`: the current section's full structured object (path, title, url, page_settings and so on), available on section-scoped renders.
- `primary_section_info`, `primary_section_slug`, `primary_section_name`: the post's designated primary section, in the same structured shape; may be null when no primary section is set.
- `sections`: flat array of numeric section IDs only; use `sections_info` instead when you need anything renderable.
- `tags_info`: array of structured tag objects (`id`, `title`, `slug`, `href`, `is_public`). Prefer this, or `formatted_tags`, for tag pills or links.
- `formatted_tags`: array of tag display objects (`display_name`, `name`, `slug`, `href`, `title`), an alternate structured shape to `tags_info`.
- `public_tags`: flat array of public-facing tag strings only.
- `tags`: flat array that mixes public tag strings with internal bookkeeping markers. Do not render this directly; use `tags_info`, `formatted_tags` or `public_tags`.
- `taxonomy`: `{ sections: { primary, all }, tags: { primary, all } }`, giving primary versus all IDs for both axes in one place.

## Dates and reading stats

- `created_ts`, `inserted_ts`, `modified_ts`, `updated_ts`, `last_published_ts`: Unix-epoch timestamps. Use these for sorting or date math. Creation, last edit and last publish are distinct moments; pick the one the request means.
- `created_date`, `inserted_date`, `last_published_date`: the same moments as plain date strings.
- `formated_created_ts`, `formated_full_created_ts`: pre-formatted, human-readable creation date strings. Prefer these over formatting a raw timestamp yourself when the existing format is acceptable.
- `words_count`: word count of the body or description.
- `time_to_read`: `{ calculation, in_seconds }`, a computed reading-time estimate.
- `scheduled_at`, `embargo_ts`: future-publish controls; rarely template-relevant, mainly for editorial status display.

## Listicle

- `listicle.items`: ordered array of listicle item objects, each with its own `headline`, `body` or `description`, and image fields, following the same trusted-HTML rules as the parent post.
- `listicle.items_order`, `listicle.groups`: ordering and grouping metadata; preserve them rather than assuming `items` alone captures presentation order.
- `listicle.settings`: behavior flags such as `use_pagination`, `use_numeration`, `layout_type`, `is_listicle_layout_type`, `is_slideshow_layout_type` and `is_voting_layout_type`. Read these before assuming a listicle renders as a simple list.

## Access, visibility and status

- `access`: `{ read_access_type, read_access_section_ids, read_access_inherited_from }`; use it to gate content that must respect paywall or membership rules.
- `is_private`: whether the post is private.
- `is_indexable_for_search_engines`, `noindex_meta_tag`, `exclude_from_search_results`: SEO visibility flags; relevant to meta-tag rendering, not body content.
- `status`: numeric post workflow status; treat it as opaque unless a verified mapping is available.

## Ads

- `NoAds`: page-level flag suppressing ad insertion.
- `disabled_insert_body_ads`: flag suppressing automatic in-body ad insertion specifically.
- `listicle.settings.use_ads`, `listicle.settings.ads_order`: listicle-specific ad placement controls.

These fields are read-only context for the ad layer. Do not act on them, and do not add ad handling merely because they exist on the payload.

## Sharing and SEO metadata

- `share_headline`, `share_url`, `share_url_ga`, `share_image`: pre-built values for share links.
- `og_title`, `og_description`: Open Graph metadata.
- `twitter_headline`: platform-specific share title.
- `fb_sharing`, `sharing_post_texts`: structured sharing-template objects. Use only when a template genuinely renders custom share UI; do not read these for ordinary body content.
- `homepage_coverline`, `frontpage_headline`: alternate headline overrides for frontpage or homepage placement contexts.

## Newsletter fields

`newsletter_is_campaign`, `newsletter_list_id`, `newsletter_settings`, `newsletter_subject`, `newsletter_alert_text`, `newsletter_template_id`, `newsletter_send_time_ts`, `newsletter_suppression_list_id`, `newsletter_group_id`, `post_as_newsletter`, `mail_list_campaign_id`: all scoped to newsletter rendering or sending contexts. Do not read these in an ordinary page or component template.

## Fields to avoid in authored templates

The following are internal, syndication or debug fields. They are not stable rendering data and commonly appear as null or empty on ordinary posts:

- Internal identifiers and workflow state: `_id`, `roar_id`, `provider_post_id`, `copied_from`, `custom_order_id`, `stage`, `stage_order`, `stage_title`, `lock`, `is_real_draft`, `is_suspicious`, `frozen_in_sections`, `split_testing`.
- Debug or introspection payloads: `debug_info`, `stats`, `attrs`, `search_phrase`, `has_more`, `listicle_filter_rendered`, `replacements_filter_rendered`.
- Shortcode plumbing: `shortcodes`, `shortcodes_params`, `shortcodes_to_expand`, `shortcode_embeds`, `has_shortcodes`, `media_has_shortcodes`, `media_shortcode_embeds`.
- Platform syndication metadata not relevant to on-site templates: `applenews_article*`, `instant_article*`, `google_amp`, `google_amp_post_url`, `redirect_desktop_traffic_to_amp`, `redirect_mobile_traffic_to_amp`, `twitter_info`, `facebook_native_videos`, `instagram_native_videos`, `is_rss_post`, `is_wordpress_post`, `is_gmail_post`, `is_fb_post`, `is_tw_post`, `is_youtube_post`, `is_giphy_post`, `is_skyword_post`, `is_seeker_post`, `is_custom_import_post`, `original_domain`, `original_url`, `original_url_hash`, `original_user_subsite`.
- Miscellaneous non-rendering fields: `favicon`, `credential_url`, `has_cta`, `direct_links_out`, `feed_id`, `bucket_list`, `files`, `verified_user`, `manual_basename`, `manual_badges_order`, `page_list`, `stage`.

Do not read these fields to drive layout, conditionals or visible content. If a request seems to need one of them, confirm the actual requirement with the user or by inspecting live usage; do not guess at its meaning from the field name.

## Final rules

- Prefer the canonical field named in each section over a same-purpose duplicate.
- Guard every field before nested access; a Post object is a compatibility mapping, not a guaranteed schema.
- Route HTML-bearing fields through `dangerously_set_inner_html`; route plain fields through ordinary interpolation. See `rebelmouse-post-rendering` for the pattern.
- Never hardcode a pixel-specific image field; defer crop selection to a verified image or post-card component when one exists.
- Treat any field not documented here as unverified until confirmed against a real fetched payload or the component contract you read.
- Before saving a file whose content reads a post field, check every field against this list. Reject any field name that was extended or guessed from a real one (`image_url`, `image_alt` and similar) rather than copied from this reference.
