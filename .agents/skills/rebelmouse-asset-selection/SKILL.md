---
name: rebelmouse-asset-selection
description: Select valid imagery for RebelMouse layouts, components and pages. Use when a visual change needs a content, brand or decorative image, or when checking whether an image source is real, existing and safe to reference.
---

# RebelMouse Asset Selection

Use only assets that are verifiable in the current repository and task.

## Valid asset sources

1. An asset already referenced by a layout, component, shared element or CSS file in `rebelmouse/`.
2. A result returned by an asset discovery or asset listing tool available in the environment.
3. A file or URL explicitly supplied by the user.
4. An existing repository design reference that already demonstrates the intended image treatment.

Do not rely on a memorized filename catalog. Never invent a filename, asset identifier or asset path.

## Asset discovery tool

If the environment provides an asset search tool and an asset listing tool, use their actual available names. Do not guess a tool name and do not describe a call that was not made. If neither tool is present, state plainly that asset discovery is unavailable and use only repository assets and user-supplied assets.

When the tools are available:

1. Search with contextually relevant terms drawn from the request.
2. If search returns one or more assets, select from those results, preferring matches by filename, title, tags or search terms and favouring an aspect ratio and visual weight that suit the placement.
3. If search succeeds but returns zero assets, list assets without requiring a contextual match and use an asset from that result.
4. Use the exact returned reference.

Only when no valid asset can be found may a visible placeholder be used. Prefer the verified image component's own placeholder or empty state when its confirmed contract provides one; otherwise use a clearly labelled structural placeholder containing no fabricated artwork, and tell the user that no suitable asset was available. Never present a placeholder as a real asset.

Do not download, upload or modify an asset unless an explicit tool and the user request authorize that operation.

## Selection workflow

1. Decide whether the image is content, decoration, branding or interface chrome.
2. Reuse an existing repository asset when it fits the requested role.
3. Search or inspect the available sources before inventing anything.
4. Use the exact returned or supplied reference.
5. Add appropriate alternative text and responsive treatment.

Do not replace an existing branded asset merely because another image seems more attractive. Preserve query strings and transformation parameters on existing asset URLs unless the requested change requires modifying them.

## Placement

Use a confirmed image component when the repository provides one and the image should remain editor-managed. Otherwise follow the established XHTML or component pattern in the target layout.

- Informative images need meaningful `alt` text.
- Purely decorative images should use empty alternative text, `alt=""`.
- Preserve width, height, aspect-ratio and responsive-source conventions already used by the repository.
- Reserve image space where existing patterns support it to reduce layout shift.
- Avoid adding a large asset where a small icon or existing CSS treatment is sufficient.

A verified `Image` component's own image slot requires a real `<img>` with the selected asset's real source and dimensions. This is different from a raw `<img/>` that bypasses the component. Use a raw `<img/>` only when discovery genuinely confirms there is no `Image` component, or for dynamic per-item post imagery inside a component's own HTML implementation, and then use a confirmed post field such as `image`.

## Do not fabricate imagery

Never substitute any of the following for a real image:

- Inline SVG artwork, canvas drawings or generated geometric scenes.
- CSS illustrations, pseudo-element artwork or improvised shapes.
- A remote URL used as an automatic fallback.
- An invented filename or asset path.
- A `[rebelmouse-image ...]`-style bracket shortcode, which belongs to rich-text post-body content and is not a layout XML node.

Do not hotlink an arbitrary web image and do not assume an external URL is stable, licensed, cacheable or allowed by site policy. Simple non-representational color, border, shadow and gradient treatments may support the layout, but they must not replace requested imagery.

## Final check

- Every referenced asset comes from the repository, an available discovery tool, or the user.
- Every content or decorative image has a real source and appropriate alternative text.
- Dimensions and responsive conventions match the established pattern.
- No fabricated artwork, remote fallback or invented path exists.
- A placeholder, if used, is honest, clearly labelled and disclosed to the user.
