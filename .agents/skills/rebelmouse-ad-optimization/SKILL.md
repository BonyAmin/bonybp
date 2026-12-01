---
name: rebelmouse-ad-optimization
description: Inspect and improve advertising placement, spacing, density and frequency in RebelMouse layouts. Use only when the user explicitly asks about ads, monetization, ad placement, ad formats, viewability or ad optimization.
---

# RebelMouse Ad Optimization

Own the advertising layer of a RebelMouse page without treating ads as generic placeholder boxes. Understand the site's existing ad setup first, then preserve or deliberately improve it within the requested page work.

## Scope boundary

Use this skill only when the user explicitly asks about ads, monetization, ad placement, ad density, ad frequency, ad formats, viewability or ad optimization.

Do not use it for an ordinary new page, layout, custom page or redesign that does not mention ads, and do not ask the user whether ads are needed. Do not use it for a small content, style, component, metadata or repair task that neither changes ad behavior nor asks about ads.

For a blank-page request, respect the composition choice already made or requested. Do not introduce ad work until the user explicitly raises it.

## Start from the current implementation

Before recommending or writing an ad change:

1. Read the relevant layout XML and identify every ad-related node, component, shared element, wrapper, prop, condition, class and script already present.
2. Read components under `rebelmouse/layouts/components/` and shared elements under `rebelmouse/layouts/shared_elements/` when ads appear to be encapsulated outside the primary XML.
3. Read any selected component's definition when its interface or rendered placement is not clear.
4. Trace conditions and page context that enable, suppress or vary ads by page type, device, template, subscription state, content position or other confirmed signals.
5. Separate what the XML controls from what an external ad platform controls. Do not claim that layout XML changes targeting, auction behavior, refresh policy, caps or reporting unless the inspected implementation proves it.

Treat the existing site implementation as the syntax source of truth. Reuse confirmed ad components, shared elements, props, slots and conditions. Never invent an ad node, placement name, unit ID, network call, targeting key, refresh timer or rendered DOM structure.

If no existing ad primitive can be found, stop before implementation and explain what is missing. Ask the user for the site-approved ad component, shared element or integration contract rather than inserting a generic container or third-party script.

## Build an ad map

Form a concise internal map of:

- Page type and primary content flow.
- Existing ad positions and the confirmed primitive used at each position.
- Formats and size behavior where the implementation exposes them.
- Device or viewport differences.
- Repeated-content frequency and the exact mechanism controlling it.
- Conditions, exclusions and fallbacks.
- Sticky, anchored, interstitial, outstream or refresh behavior only when confirmed in the current setup.
- Ownership boundaries between layout XML and the external ad stack.

Do not infer actual delivery, revenue, fill, viewability or policy compliance from the presence of markup alone.

## Decide when to ask

Infer safe choices from the user request, current XML, design tokens and established site patterns. Ask one focused question only when materially different implementations remain possible, especially when the answer changes revenue versus reading experience.

Useful unresolved choices may include:

- Whether to preserve the current ad strategy or optimize more aggressively.
- Which devices, page families or audience states are in scope.
- Required placements or formats that must remain.
- A desired in-feed or in-article interval when no current rule establishes one.
- Content or page areas where ads must not appear.

Do not ask a generic questionnaire. If the existing implementation answers the question, proceed.

## Placement and frequency decisions

Design ad opportunities as part of the page rhythm:

- Keep the primary page purpose and first meaningful content understandable before monetization interrupts it.
- Place ads at natural content boundaries rather than splitting a heading from its content, a media item from its caption, or an interaction from its result.
- Avoid accidental clustering caused by independently placed header, sidebar, in-feed or footer units.
- Preserve clear visual separation so ads are not confused with editorial content or controls.
- Account for narrow and wide layouts independently; do not assume a desktop sidebar placement transfers safely to mobile.
- For repeated feeds or article bodies, derive frequency from the confirmed current mechanism. Preserve it unless the user requests optimization or the redesign makes it invalid.
- Prefer predictable, maintainable rules over many one-off placements.
- Do not add refresh, sticky behavior, overlays or new formats unless the current integration supports them and the user request authorizes the change.

When recommending a change, distinguish confirmed implementation facts from design judgment and from questions that require analytics or ad-operations data.

## Implementation rules

- Make the smallest coherent XML change that achieves the agreed ad plan.
- Reuse the site's verified ad primitive exactly as discovered.
- Preserve confirmed unit identifiers, targeting values, consent hooks, lazy-loading behavior and suppression conditions unless the user explicitly asks to change them.
- Preserve existing data-source semantics and page-context guards.
- Use `rebelmouse-component-authoring` before changing an ad component definition.
- Use `rebelmouse-frontend-runtime` before changing page-level runtime behavior.
- Use the relevant layout, iteration, conditional and expression rules already established by the repository; do not guess their syntax.
- Keep unrelated content and styling unchanged.

## No unsupported claims

Do not claim revenue, viewability, fill rate, policy compliance or live-delivery improvements without corresponding runtime or analytics evidence.

After implementation, summarize what ad positions or rules changed and what remained unchanged. State plainly any unresolved analytics, policy, targeting or platform dependency instead of guessing.

## Completion check

Before writing, confirm:

- The current ad setup was inspected and mapped.
- Every authored ad placement uses a verified existing primitive and contract.
- Placement order and frequency are explicit for each affected viewport or content flow.
- Required conditions and exclusions remain intact.
- No ad is unintentionally adjacent to another ad or inserted at a harmful content boundary.
- Layout-controlled behavior is not confused with external ad-platform behavior.
- Any unresolved analytics, policy, targeting or platform dependency is stated plainly instead of guessed.
- No claim about revenue, viewability, fill, policy or live delivery exceeds the available evidence.
