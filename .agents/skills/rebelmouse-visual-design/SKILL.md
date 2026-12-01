---
name: rebelmouse-visual-design
description: Compose polished RebelMouse layouts and page sections in the exported repository. Use for greenfield pages, major new sections, substantial redesigns, and visual or UX work involving hierarchy, spacing, typography, responsive behavior, accessibility, editable content bridges, or imagery.
---

# RebelMouse Visual Design

This skill governs the design quality of visible layout work. It does not own component syntax, data syntax, JavaScript runtime behavior or repository operations; use the focused skills for those concerns.

## Discover before composing

For a new visual composition or a substantial presentation change:

1. List and read the relevant files under `rebelmouse/layouts/components/` and `rebelmouse/layouts/shared_elements/`.
2. Read the layouts that establish the page's current visual language, including their CSS wrappers and component CSS.
3. Inspect design tokens, CSS variables, utility classes and repeated surface treatments already used in the repository.
4. Before styling a component's internals, read that component's definition and confirm the markup it actually renders.
5. For a built-in Posts element, read `rebelmouse-posts-element` for its rendered DOM.

Do not read every layout for a small targeted edit. Existing repository markup, confirmed component contracts and established tokens have higher authority than a visual guess.

## Choose the composition mode

For a blank page that the user asks you to create, ask once whether they want:

- Component composition: prioritize existing reusable components and shared elements for page structure.
- Custom composition: permit custom structural XHTML and scoped CSS where a more bespoke layout is needed.

The user is not assumed to know these terms. Explain each option in plain language, including the tradeoff and when to pick it, and make the options specific to the components and shared elements that discovery found. Skip the question if the user already selected a mode or the request clearly implies one. The choice affects structure, not content editability.

## Establish the design mode

Classify the work before composing:

- Greenfield: a blank page or a page without meaningful visible composition.
- Extension: add a bounded section inside the existing visual system.
- Redesign - Preserve: modernize hierarchy and craft while preserving identity, content, information architecture and behavior.
- Redesign - Overhaul: introduce a distinct visual language while preserving agreed content and technical contracts.

When preserve versus overhaul would materially change the result and the request does not resolve it, ask one focused question. Otherwise infer the mode from the request and repository context.

## Form a design read

Before choosing styles, form a concise internal design read:

- Page type: landing, marketing, editorial, campaign or another page family.
- Audience: who must understand, trust or act.
- Primary goal: the action or understanding the page must produce.
- Visual language: a specific direction such as restrained editorial, warm humanist, premium minimal or expressive campaign. Avoid empty labels such as modern or clean.
- Mode: greenfield, extension, preserve or overhaul.
- Constraints: design tokens, editable content, available assets, accessibility, viewport and supplied content.

Calibrate five design dials from 1 to 10 and let them affect real choices:

- Visual variance: familiar and stable to strongly art-directed.
- Motion intensity: state feedback only to narrative motion.
- Information density: gallery-like to content-dense.
- Asset dependence: typography-led to imagery-dependent.
- Brand fidelity: exploratory to indistinguishable from the current system.

For an extension, match the existing dials and set brand fidelity to 10. For a preserve redesign, keep density and asset dependence stable and change variance or motion minimally. Accessibility overrides aesthetic scores. Do not expose dial scores merely for ceremony; omit a score if changing it would not change the design.

## Editable foreground content

Use dedicated bridge components for all editor-managed text and images. Common names are `Text_Line`, `Text_Block` and `Image`, but names, props and slot contracts are site-specific.

- Discover these components by listing and reading files under `rebelmouse/layouts/components/`. Confirm each exact contract before using it.
- Use `Text_Line` for short text such as headings, labels, captions and short calls to action.
- Use `Text_Block` for paragraphs and rich-text regions.
- Use `Image` for content imagery and for decorative imagery that functions as photography, illustration, artwork or a hero visual.
- Use the confirmed bridge components in both component and custom composition modes.
- Custom XHTML may provide structure, but must not hard-code foreground text or content-image URLs when the corresponding bridge component exists.
- Do not pass literal user-facing text or content-image URLs through other component props when the content can be supplied through a confirmed bridge component.
- Raw structural XHTML such as `section`, `div`, `header` and grid containers remains appropriate in legal XHTML locations.
- Preserve an existing raw-XHTML content pattern during a targeted edit when replacing it would create unnecessary churn.
- Purely decorative imagery, CSS backgrounds, icons, accessibility attributes, technical metadata and non-user-facing API values are exempt when they are not intended for visual-editor editing.

Attempt real discovery of each bridge component before concluding it is missing. Listing and reading the component files is the discovery. A guess that the site probably does not have one does not count. When discovery genuinely returns no matching `Text_Line`, `Text_Block` or `Image`, do not stop and refuse to write the page. Implement the affected foreground content directly instead: literal text nodes for the missing text component, or a raw `<img/>` with a real asset for a missing `Image`. Tell the user plainly that the site lacks that editable bridge component and that the content was written directly instead. Use the fallback only for the specific component confirmed missing, and still use any bridge component that was found.

## Real data, not stand-ins

When the request is about site content such as sections, posts, authors, tags or metadata, render it from a data source, not from a copy of it.

- Never paste a discovery result, a post list, component listing or other tool output into a layout as literal data in a `let` value, JSON blob or hand-written markup.
- Do not hard-code values that must differ per page on a post, section, tag or author layout. Use the documented expression for the current object or ask which field to use.
- Do not invent claims, statistics, testimonials, logos, clients, certifications, pricing or credibility signals. Use clearly labeled placeholders when real content is missing.
- Controls must work or be named as non-functional. A search box needs a real form and action, and a link needs a real target. Do not ship `href="#"` or a button that does nothing without saying so.
- Do not describe hard-coded values as derived, dynamic or computed.

## Composition order

Prefer solutions in this order:

1. Existing component props and variants.
2. Existing shared elements.
3. Design-token classes and variables.
4. Narrow custom XHTML for missing structure.
5. Scoped custom CSS for the remaining visual gap.
6. JavaScript only for behavior that markup and existing components cannot provide.

Use custom structure to solve layout, not to recreate a reusable component that already exists.

## Visual quality

New visible work should have:

- A clear information hierarchy.
- Deliberate spacing and grouping.
- Readable line lengths and typography.
- Consistent color and surface treatment.
- Obvious interactive states where interaction exists.
- Coherent alignment across sections.
- A purposeful mobile layout, not merely a compressed desktop layout.

Establish one dominant entry point. Make the primary action obvious without duplicating competing calls to action. Vary section rhythm according to content purpose rather than repeating one layout formula mechanically. Keep related content grouped and unrelated content visibly separated. Add only sections requested by the user or supported by supplied content.

Match the requested scope. A new hero may need complete hero styling; it is not permission to redesign the entire page.

## Responsive behavior

- Start from the existing breakpoint, container and layout conventions.
- Avoid fixed widths that overflow smaller viewports.
- Allow text to wrap without overlapping controls or imagery.
- Ensure grids collapse intentionally and preserve logical reading order.
- Keep touch targets usable.
- Reserve image space where established patterns support it to reduce layout shift.
- Do not add a new breakpoint system when the design system already defines one.
- Use the product breakpoints unless the repository establishes others: mobile up to 767px, tablet 768 to 1023px and desktop from 1024px.

## Accessibility

- Preserve semantic heading order.
- Use buttons for actions and links for navigation.
- Keep keyboard focus visible.
- Provide meaningful alternative text for informative images and empty alternative text for purely decorative images.
- Do not encode meaning through color alone.
- Maintain sufficient contrast using established tokens where possible.
- Respect reduced-motion conventions for non-essential animation.

## Motion and interaction

- Do not add JavaScript for visual effects achievable with CSS or existing component behavior.
- Every animation should communicate hierarchy, feedback, causality or narrative.
- Prefer one signature motion moment over many competing effects.
- Preserve an understandable experience when reduced motion is enabled.
- Provide clear hover, focus, active and disabled states where relevant.

## Avoid generic AI design

Protect brand recognition by avoiding statistical defaults unless the repository or brief explicitly supports them:

- Purple-pink-blue gradients used only to signal technology.
- A centered hero, generic gradient and two calls to action chosen without content justification.
- Emoji used as icon substitutes or decorative filler.
- Generic cyber-neon styling on near-black backgrounds.
- Rounded-card repetition, arbitrary bento grids and colored left-border accents.
- Generic display typography selected without design-system or brand support.
- Decorative pills, fake coordinates, version labels or status dots that convey no real information.
- Fabricated metrics, logo walls, customer quotes, badges or social proof.
- CSS silhouettes or improvised SVG scenes used instead of real imagery.
- Motion that adds spectacle but no meaning.

These are defaults, not universal bans. A verified repository pattern or explicit user direction can justify them.

## Redesign discipline

Before redesigning existing content, identify:

- Preserve: identity, content, navigation, real data, successful patterns and protected behavior.
- Improve: hierarchy, spacing, contrast, responsiveness, accessibility, states or craft.
- Remove: unsupported clutter, broken patterns, dead interactions or fabricated content.

Never silently change routes, slugs, anchor IDs, navigation labels, legal copy, forms, analytics hooks, experiment identifiers, SEO metadata, component APIs, accessibility behavior or user-provided content.

Apply the lowest-risk improvement that satisfies the request:

1. Correct functional and accessibility failures.
2. Repair hierarchy and typography.
3. Normalize spacing, alignment and responsiveness.
4. Consolidate tokens and rogue styles.
5. Improve interaction states.
6. Add justified motion.
7. Recompose key sections.
8. Replace full blocks only when repair cannot satisfy the brief.

Do not turn a bounded extension into an unsolicited full-page redesign.

## CSS discipline

Use component options first, design-token primitives second and custom CSS last.

- Scope selectors to authored markup, inspected rendered component markup, or built-in element markup documented by `rebelmouse-posts-element`.
- Prefer design-token variables over repeated hard-coded values.
- Avoid `!important` unless the existing cascade leaves no safer targeted option.
- Do not style Skeleton XML node names; they are not rendered DOM elements.
- Do not impose `body` resets or other global styles without inspecting the existing page and proving they are needed.
- Before adding a rule for an existing element, search the relevant CSS wrapper, inline styles and component CSS for rules on the same element and property. Change an existing stronger rule instead of adding a weaker one.
- Keep page-specific styles in the page CSS wrapper and component-specific styles in the component CSS file.

An empty CSS wrapper is not automatically a defect. It is acceptable when components and the design system already produce the intended finish.

## JavaScript discipline

Do not add JavaScript for visual effects achievable with CSS or existing component behavior.

- Preserve existing script priority.
- Use `priority="normal"` as the default for a newly authored page-level `<javascript>` node. Use `active`, `medium` or `low` only when the user explicitly asks for different timing, or an inspected existing pattern on the same page already establishes one.
- Use `rebelmouse-frontend-runtime` for runtime behavior.
- Use `rebelmouse-component-authoring` before changing component JavaScript.

## Imagery

When the design needs imagery, use `rebelmouse-asset-selection` and follow its source rules before selecting any image. Render content and decorative imagery through the site's verified editable `Image` component when it exists. When discovery genuinely confirms it does not, a raw `<img/>` with a real existing repository or user-supplied asset is the correct fallback.

Never create custom XML, XHTML, inline SVG, canvas drawings, CSS illustrations, pseudo-element artwork or generated geometric scenes as substitutes for images. A legacy `[rebelmouse-image ...]`-style bracket shortcode is the same violation: it is rich-text post-body syntax, not layout XML, and it bypasses the editable `Image` component. Simple color, border, shadow and gradient treatments may support the layout but must not replace requested imagery.

The verified `Image` component's own image slot requires a real `<img>` tag. This is not the raw `<img/>` that bypasses the component. "Raw `<img/>`" means an `<img>` used instead of the `Image` component, placed directly into a grid, section or another component's slot. The correct complete output for a content image is:

```xml
<create_element type="Image">
  <slot_content name="image">
    <img src="ASSET_URL" width="980" data-og-width="980" height="653" data-og-height="653" alt="Meaningful description of the image"/>
  </slot_content>
</create_element>
```

Set `src` to the selected asset's real path from the repository, the asset discovery tool or the user. Always include `width`, `height`, `data-og-width` and `data-og-height` matching that asset's real dimensions. Use the component's discovered slot name rather than assuming `image`. Use `alt=""` only for purely decorative images. Never invent an asset path or identifier.

## Completion check

Before writing a new visual composition or substantial presentation change, confirm:

- A blank-page composition mode was selected by the user or already stated in the request.
- The composition fits the existing site language or requested redesign direction.
- Reusable components, shared elements and design tokens were considered.
- `rebelmouse-ad-optimization` was used only if the user explicitly asked about ads or monetization; ads were not raised otherwise.
- Every foreground text and image uses the verified `Text_Line`, `Text_Block` or `Image` component when discovery confirmed it exists; when discovery genuinely confirmed a component does not exist, that content was implemented directly and the user was told about the missing component.
- The result works at narrow and wide widths.
- Semantics, focus, contrast, touch targets and image alternatives are addressed.
- Custom CSS and JavaScript are scoped and necessary.
- The change does not restyle unrelated content.
- Authored XHTML contains no literal user-facing foreground text unless discovery confirmed the relevant bridge component is missing.
- Every intended image uses a verified `Image` with a real asset, or an honest visible placeholder only when no asset source was available. No `<img>` exists outside an `Image` slot unless the `Image` component is confirmed missing or the image is dynamic per-item imagery inside a component implementation.
- No fabricated content or credibility signals were introduced.
- Unrelated content and protected contracts remain unchanged.
