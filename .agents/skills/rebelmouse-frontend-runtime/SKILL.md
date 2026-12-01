---
name: rebelmouse-frontend-runtime
description: Author browser JavaScript for RebelMouse layouts and components. Use for page-level javascript nodes, component_javascript bodies, REBELMOUSE_STDLIB helpers, bootstrap globals, context data, deferred tasks, events, dynamic content, external resources, or GSAP loading.
---

# RebelMouse Frontend Runtime

Use the public runtime rather than inventing a framework lifecycle or loading another library.

## Mental model

- The page is server rendered.
- Bootstrap data and runtime globals are established before later behavior runs.
- Component JavaScript is collected separately and executed after the component runtime is ready, generally after the important initial rendering milestones.
- Code must tolerate multiple component instances and content inserted after initial load.

Do not assume React hydration, module imports, npm packages or a client router.

## Runtime globals

Relevant globals include:

- `window.REBELMOUSE_STDLIB`
- `window.REBELMOUSE_BOOTSTRAP_DATA`
- `window.REBELMOUSE_BASE_ASSETS_URL`
- `window.REBELMOUSE_BASE_SSL_DOMAIN`
- `window.REBELMOUSE_INIT_IDLE_QUEUE`

Queue globals and bootstrap fields vary by site and runtime path. Read them defensively and do not invent a payload field. The one guaranteed exception is the `REBELMOUSE_ACTIVE_TASKS_QUEUE.push(...)` wrapper around `loadGsap`: that queue exists before page-level user scripts run and needs no existence check.

## Common stdlib helpers

The public stdlib includes helpers such as:

- `getDevice()`
- `loadContextData(selector, baseElement?)`
- `initClickHandler(button, action)`
- `htmlDecode(text)`
- `createElementChangeListener(selector, callback, oneTime?, target?)`
- `spawnTask()`
- `runAsTasks(...tasks)`
- `createSmartIntersector(config)`
- `onElementInViewport(taskConfig)`
- `rebelSlider(config)`
- `loadExternalScript(...)`
- `loadExternalStylesheet(...)`
- `loadFontFace(...)`
- `loadGsap(pluginNames, callback)`
- `getRenderer()`
- `postStatus`
- `raiseNotification(...)`
- `showInformer(...)`
- `getBootstrap()`

Use a helper only when its contract matches the task and the existing runtime reference or repository code confirms the required arguments. Prefer the smallest established helper over a custom observer, scheduler or loader.

## Context data

`loadContextData(selector, baseElement?)` reads component or element context data from rendered markup. Scope the lookup to the relevant component instance when possible.

Do not assume server-side layout scope is directly available in browser JavaScript. Values needed at runtime must reach the client through component props, rendered attributes, context data or another established bootstrap surface.

## Tasks and deferred work

Use runtime task helpers for work that should not block critical rendering. Use viewport helpers for behavior that only matters when content approaches visibility.

- Keep initialization idempotent.
- Avoid installing duplicate global listeners.
- Clean up instance-local observers when the established lifecycle provides a cleanup path.
- Do not defer behavior whose timing is functionally required earlier.

## Page-level JavaScript

Page-level `<javascript>` priority determines scheduling. Preserve existing priority on a node you are editing; do not change it merely because a default changed. For a newly authored `<javascript>` node, use `priority="normal"` as the default, not `low`. Use `active`, `medium` or `low` only when the user explicitly asks for different timing, or an inspected existing pattern on the same page already establishes one.

Never wait for `DOMContentLoaded`. Do not wrap page-level or component JavaScript in `document.addEventListener('DOMContentLoaded', function () { ... })` or an equivalent `readyState` check. The `priority` scheduling on `<javascript>`, and the backend's own wiring around `<component_javascript>`, already place the code after the point that check exists to guard. The wrapper is redundant at best and at worst never fires, because the script can load and run after `DOMContentLoaded` has already occurred.

Incorrect:

```javascript
document.addEventListener('DOMContentLoaded', function () {
  console.log('hero loaded');
});
```

Correct:

```javascript
console.log('hero loaded');
```

Write the behavior directly in the node's top-level body.

## Component JavaScript contract

There are two distinct authoring surfaces.

### Inside component_javascript

The backend automatically registers the body with `REBELMOUSE_STDLIB.components.wireComponent` and supplies `instance` and `props`.

Write only the handler body:

```javascript
function initializeToggle(instance, props) {
  function toggleExpandedState() {
    instance.classList.toggle("is-expanded");
  }

  const button = instance.querySelector("[data-toggle]");
  if (button) {
    button.addEventListener("click", toggleExpandedState);
  }
}

initializeToggle(instance, props);
```

Do not call `wireComponent` inside `component_javascript`. The registry deduplicates by component name, so the call does not produce a second registration of the same component. Called with the name the backend already registered, it returns immediately and the handler inside it never runs, which reads as the code doing nothing. Called with any other name, it wires an unrelated selector that may match nothing. Write the handler body only, and scope selectors and state to `instance`.

The registration name is the component's rendered CSS class, `Type_skin`, not the component type alone. Handler exceptions are caught and logged to the console rather than thrown, so a broken component script degrades silently; check the console before assuming the code never ran.

### In page-level or externally managed JavaScript

When code genuinely owns manual component registration, `components.wireComponent(componentName, handler)` registers behavior for matching component instances. Use a named handler and confirm the component name and markup before registering it. Do not copy this pattern into automatically wrapped component JavaScript.

## Component helpers

The component namespace also exposes helpers including:

- `components.loadLazySlots(componentId)`
- `components.loadNextPage(componentId, pageNumber, excludePostIds?, lastPostId?)`
- `components.loadComponentChannelManager()`

Use these only for components built around the corresponding server-side lazy-slot or pagination contract. Their existence does not make an arbitrary component lazy-loadable.

## Events and dynamic content

The runtime dispatches established document events, including `rebelmouse.urlChange` in URL-change flows. Prefer an established runtime event over patching browser history or polling.

For dynamically inserted markup, use the provided change listener or component lifecycle behavior rather than assuming `DOMContentLoaded` runs again.

## External resources

Use runtime loaders only when the user request and site policy require an external script, stylesheet or font. Reuse an already loaded dependency and avoid introducing remote resources as a convenience fallback.

## Animation with GSAP

`loadGsap(pluginNames, callback)` on the stdlib lazily loads the GSAP animation core plus the requested plugins. GSAP never ships in the main bundle; it loads only on request.

- Invokes `callback(gsap, plugins)` once the core and all resolvable plugins are loaded and registered, and also returns a promise of `{ gsap, plugins }`.
- Plugin names match case-insensitively and tolerate separators. Duplicates are deduped; unknown names are skipped with a console warning instead of failing.
- Hard dependencies load and register automatically, always before their dependents: `ScrollSmoother` needs `ScrollTrigger`, `CustomBounce` and `CustomWiggle` need `CustomEase`, and `MotionPathHelper` needs `MotionPath`.
- Each module is imported once and each plugin registered once per page, so repeated calls are cheap.

Request names include `ScrollTrigger`, `ScrollTo`, `Draggable`, `Flip`, `MotionPath`, `MotionPathHelper`, `Observer`, `ScrollSmoother`, `SplitText`, `MorphSVG`, `DrawSVG`, `CustomEase`, `CustomWiggle`, `CustomBounce`, `ScrambleText`, `Inertia`, `Physics2D`, `PhysicsProps`, `Pixi`, `Easel`, `Text`, `GSDevTools`, and the `Eases` alias for `RoughEase` / `ExpoScaleEase` / `SlowMo`.

In automatically wrapped component JavaScript, which already runs after the stdlib exists, call it directly and scope targets to `instance`:

```javascript
window.REBELMOUSE_STDLIB.loadGsap(["ScrollTrigger"], function onGsapReady(gsap, plugins) {
  const card = instance.querySelector(".card");
  gsap.from(card, { autoAlpha: 0, y: 20, duration: 0.5 });
});
```

In page-level JavaScript, queue the request. No existence checks for the queue or the stdlib are needed:

```javascript
window.REBELMOUSE_ACTIVE_TASKS_QUEUE.push(function startCardReveal() {
  window.REBELMOUSE_STDLIB.loadGsap(["ScrollTrigger"], function onGsapReady(gsap, plugins) {
    gsap.from(".card", { autoAlpha: 0, y: 20, duration: 0.5 });
  });
});
```

Never load GSAP through `loadExternalScript`, a CDN or npm imports. `loadGsap` is the only supported path. For animation design guidance such as reveals, staggers, counters, parallax or scroll-linked scenes, follow the visual design rules and keep the implementation within this runtime contract.

## Final rules

- Confirm whether the code is page-level JavaScript or automatically wrapped component JavaScript.
- Preserve execution priority and lifecycle behavior.
- Use named functions and instance-scoped DOM access.
- Read runtime values defensively.
- Prefer stdlib helpers and established events over custom infrastructure.
- Do not assume component data props are serialized client-side.
- No `DOMContentLoaded` wrapper or `readyState` check anywhere.
- No XML entity escaping inside a CDATA block; write JavaScript literally.
