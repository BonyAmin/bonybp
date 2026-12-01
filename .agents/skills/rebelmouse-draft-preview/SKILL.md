---
name: rebelmouse-draft-preview
description: Use when you want to push edited RebelMouse layout XML files to a branch draft and preview the result without committing, importing or deploying. Covers getting a short-lived draft token and the required `user_id` from `vcs_get_draft_preview_context` on the site MCP server, running the all-or-nothing batch draft script, evaluating the JSON result and opening the branch draft preview URL with the required `&rmvcs_draft=<user_id>` selector.
---

# RebelMouse draft preview

## Purpose

Preview edited layouts on a RebelMouse site branch without committing or importing the branch. The script compiles the dirty layout XML files through the same draft path as the CMS, writes them as the signed-in user's branch drafts, and prints the information needed to open the branch draft view of a page. Deploying or committing is a separate step.

## Scope

- The script handles only existing layout XML files below `rebelmouse/layouts/` (or a top-level `layouts/` directory).
- Only the 12 recognized layout type folders are accepted: `posts`, `sections`, `authors`, `tags`, `entry_editors`, `dashboards`, `components`, `shared_elements`, `custom_pages`, `editorial_modules`, `email_layouts` and `other_layouts`. Nested folders below a type folder are allowed.
- This first cut only creates and updates drafts. It does not preview deletions, renames or tombstones. Deletions are filtered out and never appear in `skipped`; normal renames surface as the new path. A path that git reports but that disappears before it is read is a defensive case skipped with reason `deleted-or-renamed`.
- The push is one all-or-nothing batch of at most 200 layouts. The server compiles every item before writing; any invalid item writes nothing.
- Non-layout files such as `.gitkeep`, `AGENTS.md`, JSON, JavaScript and GraphQL files are skipped.
- XML files under the layout root but outside a recognized type folder are skipped with reason `outside-layouts`; paths outside the layout root are never collected because the git pathspec is the layout root.

## Prerequisites

- Node.js 18 or newer with the built-in `fetch` (no external packages are required).
- A git checkout of the site content repository. Detached HEAD and the `main` branch are rejected; check out a feature branch.
- Any number of dirty layout XML files. Zero dirty layouts is allowed; the script then exits 0 with an empty `pushed` array, and any dirty non-layout or outside-layout paths are reported in `skipped`.
- The site MCP server connected and exposing `vcs_get_draft_preview_context`.
- A browser signed in to the site CMS for opening the preview URL.

## MCP setup

1. Call `vcs_get_draft_preview_context` on the site MCP server. It returns `{token, expires_at, user_id, site_domain}`. The `user_id` is the rm_vcs actor ID for the preview selector; it is not the token, not a profile/site ID, and must not be invented.
2. If the tool is unavailable or the site MCP server is not connected, stop and ask the user to connect or update the site MCP server. Do not invent a token and do not reuse an old token.
3. Treat the token as a secret. It is valid for 15 minutes. Do not print it, paste it into logs, write it to a file or include it in a report.
4. Pass the token directly to the script as its first argument. The script decodes the token payload to read `tenant`, `user`, `iss`, `scope` and `exp`. It does not verify the signature; the server verifies the signature and the stored token row.
5. The approved invocation passes the token as an argument, so on shared or multi-user hosts it can be visible in process listings for the token's short lifetime. Do not run the script on untrusted hosts.

The token is tenant-bound. The `site_domain` in the success summary is decoded from the token's `tenant` claim and is the origin used for both the request and the preview URL. It must match the `site_domain` returned by the MCP tool.

**The `user_id` from `vcs_get_draft_preview_context` is required.** It must be placed in the preview URL as the `rmvcs_draft` query parameter. Without it the page does not select the branch draft.

## Script usage

```text
node .agents/skills/rebelmouse-draft-preview/scripts/preview-drafts.js <draft-token> [path]
```

- `<draft-token>` is required and must start with `rmvcs_draft_`.
- `[path]` is optional. It may be a file or a directory below the layout root. Without it the script scans the whole layout root.
- The script discovers dirty files with git: tracked changes from `git diff --name-only -z --diff-filter=ACMR HEAD -- <pathspec>` and untracked files from `git ls-files --others --exclude-standard -z -- <pathspec>`.
- Deletions are filtered out of the git query and do not appear in `skipped`; normal renames surface as the new path. A path that git reports but that disappears before it is read is a defensive case skipped with reason `deleted-or-renamed`. An existing non-XML file is skipped with reason `not-layout-xml`. An XML file under the layout root but outside a recognized type folder is skipped with reason `outside-layouts`.
- Canonical API paths are always relative to the repository root and always start with `rebelmouse/layouts/<type>/...`. Unsafe path-component bytes are percent-encoded as `%XX`, and existing valid `%XX` escapes are preserved instead of double-encoded. The `record_id` is the decoded layout file base name without `.xml`.
- Duplicate `record_id` values across different paths fail before any HTTP request and list every colliding path.
- Each file must be at most 8 MiB, total content must be at most 30 MiB, the exact serialized request body must be at most 32 MiB, and the batch may contain at most 200 layouts.
- `snapshot_version` comes from `rebelmouse/rm_settings.json` when the file exists. Only integer version `1` is supported. A missing file selects version 1. Invalid or unsupported settings fail before any HTTP request.
- When at least one layout is accepted, the script sends exactly one `PATCH https://{site_domain}/r/rmvcs/api/v1/drafts/batch` request with `Authorization: Bearer <token>`, `Content-Type: application/json` and `Accept: application/json`. Redirects are rejected and the request times out after 30 seconds. There is no retry. The response body is bounded to 4 MiB.
- The script does not send `branched_from`. If the target branch does not exist, the server creates it from `main`.

The success summary is printed as one JSON object on stdout:

```json
{
  "branch": "feature",
  "site_domain": "example.com",
  "user_id": "12345",
  "snapshot_version": 1,
  "pushed": [
    {"path": "rebelmouse/layouts/posts/Home.xml", "record_id": "Home", "branch_id": "branch-id", "updated_at": "2026-11-27T16:00:00Z"}
  ],
  "skipped": [{"path": "rebelmouse/layouts/posts/AGENTS.md", "reason": "not-layout-xml"}],
  "preview": {
    "branch": "feature",
    "draft_user_id": "12345",
    "url_template": "https://example.com/<site-path>?branch=feature&rmvcs_draft=12345"
  }
}
```

A working directory with zero dirty layout files is allowed: it exits 0 with an empty `pushed` array, while any dirty non-layout or outside-layout paths are still reported in `skipped`.

## Evaluating results

1. Check the exit code.
   - `0`: the batch was pushed, or there was nothing to push.
   - `1`: the HTTP/API request failed. The JSON error on stderr has `status`, `error`, `message`, `details` and `committed` when available.
   - `2`: setup or usage error. Fix the checkout, token claims, path, settings or limits.
2. Read the stdout JSON. Confirm `pushed` contains one entry per accepted dirty layout and that each entry has the expected `path`, `record_id`, `branch_id` and `updated_at`.
3. Read `skipped`. `deleted-or-renamed` is a defensive disappeared-before-read case; deletions never appear here and normal renames surface as the new path. `not-layout-xml` is usually expected. `outside-layouts` means the file is under the root but not inside one of the 12 type folders.
4. Interpret common HTTP failures:
   - `400 invalid draft files` or an invalid branch: a file bundle or branch is invalid. Check the XML, the path, the `record_id` and the branch name.
   - `401`: the token is expired, malformed or not recognized. Get a fresh token from the MCP tool.
   - `403`: the signed-in user lacks the layout write capability (`MANAGE_DESIGN`) for the site.
   - `413`: per-file, batch or body limits were exceeded. Reduce or split the dirty layouts.
   - `503`: the draft service or site is unavailable. Try again later with a fresh token.
5. Do not automatically retry a failed write. A transport error or timeout can be ambiguous about whether the server applied the batch. The batch upsert is idempotent, but confirm the current drafts before retrying, and do not blindly retry after a timeout.

## Opening the preview

Use this URL shape:

```text
https://bonybp.rebelmouse.dev/<page-path>?branch=<URL-encoded branch>&rmvcs_draft=<URL-encoded user_id>
```

- **The `rmvcs_draft` query parameter is required.** Set it to the exact `user_id` returned by `vcs_get_draft_preview_context`. Without it the page does not select the branch draft.
- Do not use the draft token, a profile ID, a site ID, a hard-coded ID or any other value for `rmvcs_draft`. The value must be the `user_id` from the MCP tool.
- Replace `<page-path>` with the page, section, tag, author or custom-page path that should render the edited layout.
- URL-encode the branch name and the user ID.
- At ZIP export time the site-domain placeholder (`#` followed by `{sitedomain}`) is replaced with the exact forwarded host. If it is still literal in an exported file, use the `site_domain` returned by `vcs_get_draft_preview_context`.
- The older `draft` flag is the post-preview flag and does not select a VCS layout draft; always use `rmvcs_draft` for the VCS layout draft.
- Open the URL in a browser that is signed in to the site.

Verify that the page renders the edited layout. The draft belongs to the user ID in the token, the branch is exact and the site domain must match the tenant the token was minted for.

## Troubleshooting

- `git_required`: run the script inside the content repository checkout.
- `detached_head`: check out a named feature branch.
- `main_branch`: create or check out a non-main branch first.
- `missing_layout_root`: neither `rebelmouse/layouts` nor `layouts` exists.
- `outside_layout_root`: the explicit path points outside the layout root.
- `not_layout_xml`: the explicit path is not an XML layout inside a recognized type folder.
- `invalid_token`, `invalid_token_issuer`, `invalid_token_scope`, `invalid_token_tenant`, `invalid_token_user`, `invalid_token_expiry`: the token is not a valid `rmvcs_draft_` draft token or the payload is incomplete. Get a new token.
- `token_expired`: request a new token from the MCP tool.
- `duplicate_record_id`: two dirty layout files share a base name in different paths. Rename or edit only one, or push them separately.
- `unsupported_settings_version`: `rebelmouse/rm_settings.json` is invalid or names a version other than `1`.
- `file_too_large`, `content_too_large`, `too_many_drafts`: reduce the change set.
- The preview shows the live layout instead of the edit: confirm the URL includes `rmvcs_draft=<user_id>` with the exact `user_id` from `vcs_get_draft_preview_context`, confirm the branch and site domain, confirm the page uses the edited layout, and confirm the draft was pushed to that exact branch.
- The server returns `401` even though the token was just minted: the token may have expired or belongs to another site. Mint a new token on the correct site.

## Limitations

- No deletes, renames or tombstones are previewed. This first cut only creates and updates drafts.
- At most 200 dirty layouts per push.
- Duplicate decoded layout base names across different paths fail the whole batch.
- Only layout XML under `rebelmouse/layouts` (or `layouts`) is supported. Client backends, feeds, settings and other files are not pushed.
- Drafts expire after 90 days and a later commit, Git pull or version write that changes the branch invalidates them. Refresh the draft preview when the branch moves.
- The token expires after 15 minutes and cannot be revoked individually before then. Always fetch a new one for a new preview.
