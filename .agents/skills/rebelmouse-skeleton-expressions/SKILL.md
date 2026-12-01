---
name: rebelmouse-skeleton-expressions
description: Use when writing or checking Skeleton expressions in RebelMouse layout XML. Covers interpolation versus bare expressions, literals, paths, indexing, operators, pipes, fallbacks, date parsing versus formatting, if elif else chains and the narrower condition grammar.
---

# Skeleton expressions

Skeleton is the expression language inside RebelMouse layout XML. It is not Python, JavaScript or Jinja. Use only the syntax documented here.

## Interpolation versus bare expressions

Use `{{ ... }}` where a rendered string or attribute value is expected:

```xml
<h1>{{ page.path }}</h1>
<div class="card card--{{ props.variant|default:'standard' }}">...</div>
```

Use a bare expression where a Skeleton node explicitly accepts one: `let value`, `if condition`, `elif condition`, `for_each in`, and component `data` props. Do not add `{{ ... }}` around those attributes.

```xml
<let name="lead" value="posts|first"/>
<if condition="lead and lead.headline">...</if>
<for_each in="posts|slice:0:5" item="post">...</for_each>
<create_element type="article_list" items="posts|slice:0:5"/>
```

## Two grammars, not one

`if condition` and `elif condition` are evaluated by a narrower evaluator than `{{ ... }}`, `let value`, `for_each in` and component `data` props. Everything in this skill applies to those four broader surfaces. In `condition`, two features are unavailable and raise an error rather than rendering empty:

- Pipes: `condition="posts|length > 3"` is invalid.
- Bracket indexing: `condition="posts[0]"` is invalid.

Compute either with a `let` before the chain and reference the plain variable in `condition`:

```xml
<let name="post_count" value="posts|length"/>
<let name="lead_post" value="posts|first"/>

<if condition="post_count > 3">...</if>
<if condition="lead_post and lead_post.headline">...</if>
```

## Core syntax

Expressions support:

- Literals: strings, integers, booleans, lists and null-like missing values.
- Variables and dotted paths: `page.post.headline`.
- Indexing: `posts[0]`, a single literal index only. There is no Python-style slice range in brackets. `posts[1:4]` is invalid; use the `slice:start:end` pipe instead, for example `posts|slice:1:4`.
- Boolean logic: `and`, `or`, `not`.
- Comparisons: `==`, `!=`, `<`, `<=`, `>`, `>=`.
- Membership: `value in collection`, `value not in collection`. Available in `condition` and in bare-expression attributes.
- Arithmetic: `+`, `-`, `*`, `/` and supported integer-style operations.
- Ternaries: `value_if_true if condition else value_if_false`.

Use brackets for hyphenated mapping keys rather than dotted access:

```xml
{{ record['display-name'] }}
```

## Fallbacks and guards

Use `or` for a short fallback when both operands are safe to evaluate:

```xml
{{ page.post.headline or 'Untitled' }}
```

Use short-circuit guards before optional dereferences:

```xml
<if condition="page.post and page.post.headline">...</if>
```

Do not assume a page-specific value exists outside its page type. Read `rebelmouse-skeleton-data` for the page context surface when availability is unclear.

## Pipes

Pipes transform the value on their left:

```xml
{{ page.path|strip|upper }}
{{ posts|slice:0:5|length }}
```

The complete supported set:

| Purpose | Pipes |
|---|---|
| Sequence | `first`, `last`, `slice:start[:end]`, `length`, `join[:separator]` |
| String | `upper`, `lower`, `title`, `strip`, `split:separator`, `replace:old:new`, `truncate:length[:ellipsis]`, `strip_html`, `md5hash`, `sha1hash` |
| Fallback | `default:value` |
| Date | `date:format` (parse), `dateformat[:format[:timezone]]` (format) |

This table is the complete set. A pipe that is not listed does not exist and raises an unknown-pipe error.

Each pipe accepts only certain subject types and raises a type error otherwise. A pipe is not a safe way to handle a possibly missing value. Sequence pipes need a list; string pipes need a string. `posts|first` on a missing `posts` raises rather than returning empty, so guard the value first or use `default` (which accepts any type) before a typed pipe. `first` and `last` on a present-but-empty list return nothing rather than raising.

### Date parse versus date format

The two date pipes move in opposite directions, and mixing them up is silent rather than loud:

- `dateformat:format[:timezone]` formats a Unix timestamp into a display string. Use it for timestamp fields such as `created_ts` and `last_published_ts`.
- `date:format` parses a date string into a Unix timestamp integer. Given a number it returns that number unchanged and ignores the format argument. So `{{ created_ts|date:'%Y-%m-%d' }}` renders a raw epoch number such as `1700000000`, not a date. It never raises; it just outputs the wrong value.

Parse then format is the only reason to chain them:

```xml
{{ event_date_string|date:'%Y-%m-%d'|dateformat:'%B %d, %Y' }}
```

Examples:

```xml
{{ posts|first }}
{{ posts|slice:1:6 }}
{{ names|join:', ' }}
{{ headline|truncate:80:'...' }}
{{ description|strip_html|strip }}
{{ label|default:'Untitled' }}
{{ created_ts|dateformat:'%Y-%m-%d' }}
```

Pipe arguments are colon-separated. Quote string arguments when punctuation, whitespace or an empty string would otherwise be ambiguous. Keep quoting consistent with the surrounding XML attribute quotes.

Every pipe argument must be a literal. A variable cannot be passed as an argument: `posts|slice:0:limit` is invalid even when `limit` is in scope, because the argument is read literally rather than resolved. Write the bound literally (`posts|slice:0:5`), or shape the value in an earlier `let`. A pipe is the only call form the grammar accepts; no other function call may appear in an expression.

Pipes bind to the expression on their left. Add parentheses when combining a pipe with arithmetic, boolean logic or a ternary and the intended order is not obvious.

## Missing values and truthiness

- Missing values commonly render as empty output in interpolation.
- Empty strings, empty collections, false booleans and missing values are falsey in conditions.
- Missing nested values can still make an expression unsafe; guard the parent before dereferencing.
- `default` is useful for presentation fallbacks, not as a substitute for guarding a structurally optional object.

## Escaping

Normal interpolation follows the template renderer's escaping behavior. Do not bypass escaping unless an established node or backend contract explicitly requires trusted HTML. The trusted-HTML node is documented in `rebelmouse-post-rendering`.

Outside CDATA, the surrounding document is still XML. Escape `&` as `&amp;` and do not use HTML-only named entities.

## Conditional chains

Author conditional rendering with contiguous sibling `if`, `elif` and `else` nodes:

```xml
<if condition="page.is_post_page">
  ...
</if>
<elif condition="page.is_section_page">
  ...
</elif>
<else>
  ...
</else>
```

The rendering pipeline may transform this authored form into `choose`, `when` and `otherwise`. Prefer `if` / `elif` / `else` for new chains. Preserve an existing compiled form when a targeted edit does not require converting it.

Chain rules:

- `if` starts a chain and requires `condition`.
- Zero or more `elif` siblings may follow; each requires `condition`.
- One optional `else` may end the chain and has no condition.
- Branches must be contiguous siblings. Unrelated text or elements between them break the chain.
- `elif` and `else` are not standalone nodes.
- Evaluation stops after the first truthy branch.
- If no branch matches and there is no `else`, the chain renders nothing.

Correct:

```xml
<if condition="featured_posts">
  ...
</if>
<elif condition="recent_posts">
  ...
</elif>
<else>
  ...
</else>
```

Incorrect, because a sibling element breaks the chain:

```xml
<if condition="featured_posts">...</if>
<div>Breaks the chain</div>
<else>...</else>
```

`condition` holds a standalone Skeleton expression without `{{ ... }}`:

```xml
<if condition="page.is_post_page and page.post">...</if>
```

Conditions support truthiness, boolean operators (`and`, `or`, `not`), comparisons (`==`, `!=`, `<`, `<=`, `>`, `>=`), membership tests (`in`, `not in`), dotted paths, list literals, arithmetic, ternaries and visible scope variables. Use parentheses when grouping is not obvious. Remember the narrower rules: no pipes and no bracket indexing inside `condition`.

Use `and` and `or` ordering to guard optional values before dereferencing them:

```xml
<if condition="page.post and page.post.headline">...</if>
```

Branches read the scope in which the chain appears:

- Page markup can read page context and fetched values.
- A component skin can also read `props` and `instance_id`.
- Inside `for_each`, branches can read the item, loop metadata and outer scope.

A branch does not create a durable variable scope of its own. Use `let` before the chain when several branches need the same derived value.

Conditionals may be nested. Keep nesting shallow when a flat chain expresses the same intent.

## Structured condition attribute warning

The visual condition builder stores a JSON `{left, operator, right}` object in a `data-<attr>-structured` attribute so a condition can be edited as form fields:

```xml
<if test="featured_post.label == 'Sponsored'"
    data-test-structured='{"left": "featured_post.label", "operator": "==", "right": "Sponsored"}'>
```

This is not authoring syntax. The expression is the source of truth and the structured attribute is derived from it.

- Always write the real `condition` expression. A node carrying only a structured attribute has no condition and renders unconditionally.
- Do not hand-author the structured attribute. Omitting it is safe and self-healing; a hand-written one that disagrees with the expression is the hazard.
- The builder can express only presence, `==`, `>`, `<`, `>=` and `<=`. Conditions using `and`, `or`, `not` or `in` have no structured equivalent.
- Preserve an existing structured attribute only when you are not changing that node's condition. If you change the condition, drop the structured attribute and let the editor regenerate it.

## Authoring rules

- Prefer a simple expression or a named `let` over repeating a long expression.
- Use `{{ ... }}` only in interpolation surfaces.
- Use bare expressions in `condition`, `value`, `in` and `data` props, remembering that `condition` accepts no pipe and no bracket index.
- Do not invent Python, JavaScript or Jinja features. The confirmed recurring mistake is bracket-range slicing. Treat every bracket access as a single-index lookup only. The moment a colon appears inside brackets, stop and rewrite it as a `slice` pipe.
- Keep complex conditional structure in `if` / `elif` / `else` nodes rather than embedding unreadable nested ternaries.

## Confirmed failure examples

These forms are invalid or silently wrong. Do not write them.

| Written form | Problem | Correct form |
|---|---|---|
| `posts[1:4]` | Invalid bracket range | `posts|slice:1:4` |
| `posts|slice:1:4` in `condition` | Pipes are not allowed in `condition` | compute in `let`, then compare the variable |
| `posts[0]` in `condition` | Bracket indexing is not allowed in `condition` | `start = posts|first` with `let`, then use `start` |
| `created_ts|date:'%Y-%m-%d'` | Parses a date string; on a timestamp it returns the raw epoch number | `created_ts|dateformat:'%Y-%m-%d'` |
| `posts|slice:0:limit` | Pipe arguments must be literals | `posts|slice:0:5`, or shape the value earlier |

## Final check

- Interpolation uses `{{ ... }}`; bare-expression attributes do not.
- Every pipe is in the table and receives the correct subject type.
- Every pipe argument is a literal.
- Date fields use `dateformat`, not `date`.
- `condition` contains no pipe and no bracket index.
- Branches are contiguous siblings.
- No bracket range slicing appears anywhere.
