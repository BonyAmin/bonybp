# Client backends

Client backends are JavaScript HTTP endpoints. Each endpoint has a metadata file, a script and optional request schemas.

## Path and identity

An endpoint lives at:

```text
rebelmouse/client_backends/<name>/<METHOD>/
```

`<METHOD>` is one of the uppercase values `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS` or `HEAD`. The entity identity is `METHOD:name`. The same name with two methods is two separate endpoints.

The `<name>` folder must match `^[A-Za-z0-9_][A-Za-z0-9._~-]*$`: letters, digits, `_`, `.`, `~` and `-`, where the first character cannot be `.` or `-`. Spaces, `#`, `?`, `/` and other characters are invalid on the owner even though the repository path encoder could represent them.

## Files

| File | Required | Purpose |
|---|---|---|
| `meta.json` | Yes | Endpoint metadata. Must be a JSON object. |
| `script.js` | Yes | The endpoint program. |
| `query.json` | No | JTD schema for the query input. |
| `body.json` | No | JTD schema for the body input. |
| `headers.json` | No | JTD schema for the header input. |
| `cookies.json` | No | JTD schema for the cookie input. |

There are no mandatory schema files, but provide the schema file for each input the script reads.

## meta.json

Required fields:

| Field | Type | Rule |
|---|---|---|
| `enabled` | boolean | Must be present and a boolean. Missing or `null` is rejected. |
| `internal` | boolean | Must be present and a boolean. Missing or `null` is rejected. |

Recommended identity fields:

| Field | Type | Rule |
|---|---|---|
| `name` | string | Optional. When present it must equal the endpoint folder name. The folder is the identity. |
| `method` | string | Optional. When present it must equal the method folder. The `METHOD` folder is the identity. |

Optional fields:

| Field | Type | Rule |
|---|---|---|
| `displayName` | string | Non-empty display name. |
| `isLongRunning` | boolean | Opt into asynchronous long-running execution. |
| `allowPlatformWrites` | boolean | Opt a write-method endpoint into the platform token for outbound calls. |
| `originWhitelist` | array of strings | Hosts a plain `fetch` may call. |
| `responseType` | string | Response type metadata. |
| `schemas` | object | Optional `successResponse` and `errorResponse` JTD strings. |

Unknown fields are preserved as endpoint configuration. Do not add runtime fields.

```json
{
  "name": "weather",
  "method": "GET",
  "displayName": "Weather",
  "enabled": true,
  "internal": false,
  "isLongRunning": false,
  "allowPlatformWrites": false,
  "originWhitelist": ["api.example.com"],
  "responseType": "",
  "schemas": {}
}
```

## Input schemas

Schema files are JSON Type Definition (JTD) schemas stored as JSON text. For a non-empty schema, use an object schema with `properties` (required fields) and/or `optionalProperties` at the top level: the retained execution runtime compiles that object form from `properties`/`optionalProperties`, validates with those two maps and strips undeclared fields. Top-level `discriminator`, `elements` or `values` schemas are not honored by that runtime, while nested field values may use the other JTD forms.

Individual field values may use the JTD scalar types `boolean`, `string`, `timestamp`, `float32`, `float64`, `int8`, `uint8`, `int16`, `uint16`, `int32` and `uint32`, plus `enum`, `elements` (array), `values` (map), `discriminator` with `mapping`, and `nullable`.

- `query.json` is always available.
- `body.json` is used only for `POST`, `PUT` and `PATCH`.
- `headers.json` and `cookies.json` are used when non-empty.

A missing file or `{}` means the corresponding `input` section is empty at runtime. If the script reads `input.query.limit`, declare `limit` in `query.json`:

```json
{
  "properties": {},
  "optionalProperties": {
    "limit": { "type": "uint16" }
  }
}
```

## script.js

The script must define `async function main(input) { ... }`. The runtime calls `main(input)`; it is the only required entry point.

`input` is `{ query, body, headers, cookies }`. Each section is validated by the corresponding schema and is an empty object when that schema is absent or empty.

Return an object `{ body, status?, headers? }`:

- `body` must be a string or an ArrayBuffer.
- `status` must be an integer. Omitting it means 200.
- `headers` must be an object whose values are strings.

Available read-only globals are `ENVIRONMENT` (deployment values), `CONTEXT` (request and execution context), `RM_UTILS` and `fetch`. `RM_UTILS.fetch.publicApi`, `RM_UTILS.fetch.embeddings.public` and `RM_UTILS.fetch.embeddings.private` are platform-mediated fetches.

A plain `fetch` may only call hosts listed in `originWhitelist`:

- An entry without a port covers ports 80 and 443 only.
- An entry with a port covers exactly that port.
- A domain entry does not cover its subdomains.
- Wildcards are not allowed.
- Private, reserved and internal hosts and infrastructure ports are rejected.

Do not import or require modules. Do not reassign `ENVIRONMENT`, `CONTEXT`, `fetch` or `internalCall`. Do not pass environment values into a fetch URL or body, and do not return environment values.

Normal execution has a 2-minute timeout. An `isLongRunning` endpoint runs asynchronously with a 20-minute timeout. `allowPlatformWrites` opts a write-method endpoint into the platform JWT for its outbound calls.

Complete minimal pair:

```json
{
  "name": "hello",
  "method": "GET",
  "enabled": true,
  "internal": false,
  "isLongRunning": false,
  "allowPlatformWrites": false,
  "originWhitelist": [],
  "responseType": "",
  "schemas": {}
}
```

```js
async function main(input) {
  return {
    status: 200,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ok: true, query: input.query }),
  };
}
```

## Do not add runtime fields

Do not include `compiledSource`, `authors`, runtime errors or counters, native IDs or timestamps. They are not source files and are supplied by the platform.

Parent: [../AGENTS.md](../AGENTS.md). Repository rules: [../../AGENTS.md](../../AGENTS.md).
