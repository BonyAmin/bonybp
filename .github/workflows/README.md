# GitHub Actions pull-signal workflow

This workflow ships at `.github/workflows/rm-vcs-signal.yml` in the exported snapshot. It signals one branch and commit to rm_vcs and lets the server pull the repository over the registered SSH remote. It does not upload a snapshot, use a Git key or run a manifest scanner.

## Prerequisites

1. Register the content repository in the rm_vcs dashboard (`POST /public/api/v1/git/repos`) with its SSH remote URL and `allow_main`. The response contains the repository metadata, a one-time repository API key and no private key.
2. Read `GET /public/api/v1/git/repos/{repo_id}/public-key` and install the returned SSH public key as a deploy key with read access on the content repository.
3. Store the one-time API key as the content repository secret `RM_VCS_REPOSITORY_KEY`. It is shown only at registration and is never returned again. Rotate by deleting and re-registering the repository.
4. The exported snapshot needs no repository URL variable: the ZIP exporter injects the site host into the workflow's pull-signal URL, so the workflow posts to `https://<site-host>/r/rmvcs/git/v1/pulls`. The runner must be able to reach that endpoint. Use HTTPS when sending the key over a network.

If this workflow is copied outside an exported snapshot, replace the site-origin placeholder in the pull-signal URL with the site host manually.

The SSH host-key fingerprint is resolved and pinned by rm_vcs at registration. It is trust-on-first-use and is not returned to the dashboard.

## What the workflow does

- Uses GitHub's ref name and commit SHA for branch pushes and manual runs on a branch. Branch names are passed as data and JSON-encoded, not interpolated into shell code.
- Runs on a branch push only when the push changes at least one file under `rebelmouse/` that is not a Markdown (`.md`) file. A push that changes only Markdown files, including folder `AGENTS.md` files, does not run the workflow. Manual dispatch is not path-filtered and still runs on the selected branch.
- Sends a pull signal via the public gateway with:

  ```http
  Authorization: Bearer <repository API key>
  Content-Type: application/json

  {"branch":"main","commit_sha":"0123456789abcdef0123456789abcdef01234567"}
  ```

- Captures the signal response body, parses `pull_id` and writes it to the step output. The step prints the `pull_id` and `status` and never prints the key or request headers.
- Polls the repository-token status endpoint `GET /r/rmvcs/git/v1/pulls/{pull_id}` with the same repository key every 2 seconds, sending `Accept: application/json`. Each successful poll prints the observed `status` (`pending`, `running`, `succeeded` or `failed`) so the run shows progress instead of appearing to hang. The poll URL carries a cache-busting `__attempt=<timestamp>` query parameter; the server ignores it, and the status response is `Cache-Control: no-store`.
- Transient status HTTP 5xx or network failures are retried until the 15-minute deadline, while `401`, `403`, `404` and other 4xx responses fail immediately with the HTTP code.
- The job succeeds only when the durable pull job status is `succeeded`; a `failed` status or a 15-minute timeout fails the job.

The signal returns `{pull_id,status}`, and a `200` response means the job was accepted and persisted, not applied. rm_vcs pulls the commit asynchronously, so the workflow waits for the terminal job status. A `403` means `main` was signalled while `allow_main=false`; other branches are accepted by design. A `401` means the repository API key is invalid, deleted or bound to a different tenant. A `failed` job status exposes sanitized `error_code` and `error_message` values, which the workflow prints to stderr before failing.

The repository key can read the status of its own pull jobs through the repository-token status route, but it cannot list all jobs. Use the dashboard with `GET /public/api/v1/git/pulls` and `GET /public/api/v1/git/pulls/{pull_id}` and the normal public session for the cross-repository list and detail view.

## Workflow

The workflow is already included at `.github/workflows/rm-vcs-signal.yml`. It runs on pushes to all branches that change at least one non-Markdown file under `rebelmouse/` and can also be dispatched manually for a selected branch, using the commit GitHub supplies for that run. It skips branch deletions and does not signal tags (including manual runs on a tag). The workflow needs no checkout, Go setup, source repository variables, or manual branch/SHA inputs; it uses `jq` and `curl` on the GitHub-hosted Ubuntu runner. As with GitHub Actions generally, the workflow must be present on the relevant branch for its push to run, and manual dispatch requires the workflow on the default branch.

Runs are not grouped by branch, so a newer run does not replace a pending one through workflow concurrency. GitHub scheduling and delivery and the asynchronous pull worker do not guarantee that signals or applications complete in push order; the last successful application wins.

## Diagnostics

The workflow prints the `pull_id`, the status observed on every poll, and the terminal status; for a failed job it also prints the sanitized `error_code`/`error_message`. It never prints the repository key, request headers or payloads, and it does not follow redirects. Keep the key in the repository secret and out of workflow logs. The site gateway must supply the forwarded host to rm_vcs.
