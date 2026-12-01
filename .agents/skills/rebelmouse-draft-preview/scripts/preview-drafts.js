#!/usr/bin/env node
'use strict';
const childProcess = require('child_process');
const fs = require('fs');
const path = require('path');
const TOKEN_PREFIX = 'rmvcs_draft_';
const TOKEN_ISSUER = 'rmvcs';
const TOKEN_SCOPE = 'draft_write';
const TOKEN_EXPIRY_SKEW_SECONDS = 5;
const BATCH_PATH = '/r/rmvcs/api/v1/drafts/batch';
const PER_FILE_LIMIT_BYTES = 8 * 1024 * 1024;
const TOTAL_CONTENT_LIMIT_BYTES = 30 * 1024 * 1024;
const REQUEST_BODY_LIMIT_BYTES = 32 * 1024 * 1024;
const RESPONSE_BODY_LIMIT_BYTES = 4 * 1024 * 1024;
const MAX_DRAFT_COUNT = 200;
const REQUEST_TIMEOUT_MS = 30000;
const SETTINGS_PATH = 'rebelmouse/rm_settings.json';
const CANONICAL_PREFIX = 'rebelmouse/layouts/';
const LAYOUT_TYPE_FOLDERS = new Set([
  'posts',
  'sections',
  'authors',
  'tags',
  'entry_editors',
  'dashboards',
  'components',
  'shared_elements',
  'custom_pages',
  'editorial_modules',
  'email_layouts',
  'other_layouts',
]);
class PreviewError extends Error {
  constructor(exitCode, code, message, status, details, committed) {
    super(message);
    this.exitCode = exitCode;
    this.code = code;
    this.status = status;
    this.details = details;
    this.committed = committed;
  }
}
function setupFailure(code, message, details) {
  return new PreviewError(2, code, message, undefined, details, undefined);
}
function httpFailure(status, code, message, details, committed) {
  return new PreviewError(1, code, message, status, details, committed);
}
function toPosix(filePath) {
  return filePath.replace(/\\/g, '/');
}
function isDirectory(absolutePath) {
  try {
    return fs.statSync(absolutePath).isDirectory();
  } catch (statFailure) {
    return false;
  }
}
function isRegularFile(absolutePath) {
  try {
    return fs.statSync(absolutePath).isFile();
  } catch (statFailure) {
    return false;
  }
}
function isOutsideRoot(relativePath) {
  return relativePath === '..' || relativePath.startsWith('../') || path.isAbsolute(relativePath);
}
function isHexDigit(byte) {
  return (byte >= 48 && byte <= 57) || (byte >= 65 && byte <= 70) || (byte >= 97 && byte <= 102);
}
function isSafePathByte(byte) {
  return (byte >= 48 && byte <= 57) || (byte >= 65 && byte <= 90) || (byte >= 97 && byte <= 122) || byte === 46 || byte === 95 || byte === 45;
}
function encodePathComponent(component) {
  const componentBytes = Buffer.from(component, 'utf8');
  let encoded = '';
  for (let byteIndex = 0; byteIndex < componentBytes.length; byteIndex += 1) {
    const byte = componentBytes[byteIndex];
    if (isSafePathByte(byte)) {
      encoded += String.fromCharCode(byte);
      continue;
    }
    if (byte === 37 && byteIndex + 2 < componentBytes.length && isHexDigit(componentBytes[byteIndex + 1]) && isHexDigit(componentBytes[byteIndex + 2])) {
      encoded += '%' + String.fromCharCode(componentBytes[byteIndex + 1], componentBytes[byteIndex + 2]);
      byteIndex += 2;
      continue;
    }
    encoded += '%' + byte.toString(16).toUpperCase().padStart(2, '0');
  }
  return encoded;
}
function encodeLayoutPath(relativePath) {
  const encodedSegments = relativePath.split('/').map(encodePathComponent);
  return CANONICAL_PREFIX + encodedSegments.join('/');
}
function decodeRecordID(fileBaseName) {
  const baseBytes = Buffer.from(fileBaseName, 'utf8');
  const decodedBytes = [];
  for (let byteIndex = 0; byteIndex < baseBytes.length; byteIndex += 1) {
    if (baseBytes[byteIndex] === 37 && byteIndex + 2 < baseBytes.length && isHexDigit(baseBytes[byteIndex + 1]) && isHexDigit(baseBytes[byteIndex + 2])) {
      const decodedByte = parseInt(String.fromCharCode(baseBytes[byteIndex + 1], baseBytes[byteIndex + 2]), 16);
      decodedBytes.push(decodedByte);
      byteIndex += 2;
      continue;
    }
    decodedBytes.push(baseBytes[byteIndex]);
  }
  return Buffer.from(decodedBytes).toString('utf8');
}
function decodeDraftToken(draftToken) {
  if (typeof draftToken !== 'string' || !draftToken.startsWith(TOKEN_PREFIX)) {
    throw setupFailure('invalid_token', 'draft token must start with rmvcs_draft_');
  }
  const tokenBody = draftToken.slice(TOKEN_PREFIX.length);
  const tokenSegments = tokenBody.split('.');
  if (tokenSegments.length !== 3 || tokenSegments[1] === '') {
    throw setupFailure('invalid_token', 'draft token is not a signed JWT');
  }
  let claims = null;
  try {
    claims = JSON.parse(Buffer.from(tokenSegments[1], 'base64url').toString('utf8'));
  } catch (decodeFailure) {
    throw setupFailure('invalid_token', 'draft token payload is not valid JSON');
  }
  if (claims === null || typeof claims !== 'object' || Array.isArray(claims)) {
    throw setupFailure('invalid_token', 'draft token payload is invalid');
  }
  if (claims.iss !== TOKEN_ISSUER) {
    throw setupFailure('invalid_token_issuer', 'draft token issuer is invalid');
  }
  if (claims.scope !== TOKEN_SCOPE) {
    throw setupFailure('invalid_token_scope', 'draft token scope is invalid');
  }
  if (typeof claims.tenant !== 'string' || claims.tenant === '') {
    throw setupFailure('invalid_token_tenant', 'draft token tenant is missing');
  }
  if (typeof claims.user !== 'string' || claims.user === '') {
    throw setupFailure('invalid_token_user', 'draft token user is missing');
  }
  const expiresAt = Number(claims.exp);
  if (!Number.isFinite(expiresAt)) {
    throw setupFailure('invalid_token_expiry', 'draft token expiry is missing');
  }
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (expiresAt < nowSeconds - TOKEN_EXPIRY_SKEW_SECONDS) {
    throw setupFailure('token_expired', 'draft token has expired');
  }
  return { siteDomain: claims.tenant, userId: claims.user };
}
function findRepositoryRoot() {
  let output = null;
  try {
    output = childProcess.execFileSync('git', ['rev-parse', '--show-toplevel'], {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (gitFailure) {
    throw setupFailure('git_required', 'run this script inside a git checkout');
  }
  const repositoryRoot = output.toString('utf8').trim();
  if (repositoryRoot === '') {
    throw setupFailure('git_required', 'run this script inside a git checkout');
  }
  return repositoryRoot;
}
function runGit(repositoryRoot, gitArguments) {
  try {
    return childProcess.execFileSync('git', gitArguments, {
      cwd: repositoryRoot,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (gitFailure) {
    throw setupFailure('git_failed', 'git command failed');
  }
}
function runGitLines(repositoryRoot, gitArguments) {
  const output = runGit(repositoryRoot, gitArguments).toString('utf8');
  return output.split('\0').filter((line) => line !== '');
}
function currentBranch(repositoryRoot) {
  const branchName = runGit(repositoryRoot, ['rev-parse', '--abbrev-ref', 'HEAD'])
    .toString('utf8')
    .trim();
  if (branchName === 'HEAD') {
    throw setupFailure('detached_head', 'detached HEAD is not supported; check out a branch');
  }
  if (branchName === 'main') {
    throw setupFailure('main_branch', 'drafts cannot target main; check out a feature branch');
  }
  if (branchName === '') {
    throw setupFailure('missing_branch', 'could not determine the current branch');
  }
  return branchName;
}
function resolveLayoutRoot(repositoryRoot) {
  const layoutRootCandidates = [
    path.join(repositoryRoot, 'rebelmouse', 'layouts'),
    path.join(repositoryRoot, 'layouts'),
  ];
  for (let candidateIndex = 0; candidateIndex < layoutRootCandidates.length; candidateIndex += 1) {
    const candidate = layoutRootCandidates[candidateIndex];
    if (isDirectory(candidate)) {
      return candidate;
    }
  }
  throw setupFailure('missing_layout_root', 'no rebelmouse/layouts or layouts directory found');
}
function resolveTarget(repositoryRoot, layoutRoot, targetArgument) {
  if (targetArgument === undefined || targetArgument === '') {
    return { absolutePath: layoutRoot, isDirectory: true };
  }
  const targetCandidates = [];
  if (path.isAbsolute(targetArgument)) {
    targetCandidates.push(path.resolve(targetArgument));
  } else {
    targetCandidates.push(path.resolve(repositoryRoot, targetArgument));
    const workingCandidate = path.resolve(process.cwd(), targetArgument);
    if (!targetCandidates.includes(workingCandidate)) {
      targetCandidates.push(workingCandidate);
    }
  }
  let targetAbsolutePath = null;
  for (let candidateIndex = 0; candidateIndex < targetCandidates.length; candidateIndex += 1) {
    const candidate = targetCandidates[candidateIndex];
    if (fs.existsSync(candidate)) {
      targetAbsolutePath = candidate;
      break;
    }
  }
  if (targetAbsolutePath === null) {
    throw setupFailure('missing_path', 'the requested path does not exist');
  }
  const relativeToRoot = toPosix(path.relative(layoutRoot, targetAbsolutePath));
  if (relativeToRoot === '') {
    return { absolutePath: layoutRoot, isDirectory: true };
  }
  if (isOutsideRoot(relativeToRoot)) {
    throw setupFailure('outside_layout_root', 'path must be inside the layout root');
  }
  let targetStat = null;
  try {
    targetStat = fs.statSync(targetAbsolutePath);
  } catch (statFailure) {
    throw setupFailure('missing_path', 'the requested path does not exist');
  }
  if (targetStat.isDirectory()) {
    return { absolutePath: targetAbsolutePath, isDirectory: true };
  }
  if (!targetStat.isFile()) {
    throw setupFailure('invalid_path', 'the requested path must be a file or directory');
  }
  if (!targetAbsolutePath.endsWith('.xml')) {
    throw setupFailure('not_layout_xml', 'the requested file is not an .xml layout');
  }
  const relativeSegments = relativeToRoot.split('/');
  if (relativeSegments.length < 2 || !LAYOUT_TYPE_FOLDERS.has(relativeSegments[0])) {
    throw setupFailure('not_layout_xml', 'the requested file is not a recognized layout');
  }
  return { absolutePath: targetAbsolutePath, isDirectory: false };
}
function readSnapshotVersion(repositoryRoot) {
  const settingsFile = path.join(repositoryRoot, ...SETTINGS_PATH.split('/'));
  if (!fs.existsSync(settingsFile)) {
    return 1;
  }
  let settingsText = null;
  try {
    settingsText = fs.readFileSync(settingsFile, 'utf8');
  } catch (readFailure) {
    throw setupFailure('invalid_settings', 'rebelmouse/rm_settings.json could not be read');
  }
  let settings = null;
  try {
    settings = JSON.parse(settingsText);
  } catch (parseFailure) {
    throw setupFailure('invalid_settings', 'rebelmouse/rm_settings.json is not valid JSON');
  }
  if (settings === null || typeof settings !== 'object' || Array.isArray(settings)) {
    throw setupFailure('invalid_settings', 'rebelmouse/rm_settings.json must be an object');
  }
  if (!Number.isInteger(settings.version)) {
    throw setupFailure('unsupported_settings_version', 'rebelmouse/rm_settings.json version must be an integer');
  }
  if (settings.version !== 1) {
    throw setupFailure('unsupported_settings_version', 'only snapshot version 1 is supported');
  }
  return settings.version;
}
function collectDirtyPaths(repositoryRoot, pathSpec) {
  const trackedPaths = runGitLines(repositoryRoot, [
    'diff',
    '--name-only',
    '-z',
    '--diff-filter=ACMR',
    'HEAD',
    '--',
    pathSpec,
  ]);
  const untrackedPaths = runGitLines(repositoryRoot, [
    'ls-files',
    '--others',
    '--exclude-standard',
    '-z',
    '--',
    pathSpec,
  ]);
  const seenPaths = new Set();
  const dirtyPaths = [];
  const combinedPaths = trackedPaths.concat(untrackedPaths);
  for (let pathIndex = 0; pathIndex < combinedPaths.length; pathIndex += 1) {
    const dirtyPath = toPosix(combinedPaths[pathIndex]);
    if (seenPaths.has(dirtyPath)) {
      continue;
    }
    seenPaths.add(dirtyPath);
    dirtyPaths.push(dirtyPath);
  }
  dirtyPaths.sort();
  return dirtyPaths;
}
function classifyDirtyPaths(repositoryRoot, layoutRoot, dirtyPaths) {
  const accepted = [];
  const skipped = [];
  for (let pathIndex = 0; pathIndex < dirtyPaths.length; pathIndex += 1) {
    const dirtyPath = dirtyPaths[pathIndex];
    const absolutePath = path.join(repositoryRoot, ...dirtyPath.split('/'));
    if (!isRegularFile(absolutePath)) {
      skipped.push({ path: dirtyPath, reason: 'deleted-or-renamed' });
      continue;
    }
    const fileName = dirtyPath.split('/').pop();
    if (!fileName.endsWith('.xml') || fileName === '.xml') {
      skipped.push({ path: dirtyPath, reason: 'not-layout-xml' });
      continue;
    }
    const relativeToRoot = toPosix(path.relative(layoutRoot, absolutePath));
    if (isOutsideRoot(relativeToRoot)) {
      skipped.push({ path: dirtyPath, reason: 'outside-layouts' });
      continue;
    }
    const relativeSegments = relativeToRoot.split('/');
    if (relativeSegments.length < 2 || !LAYOUT_TYPE_FOLDERS.has(relativeSegments[0])) {
      skipped.push({ path: dirtyPath, reason: 'outside-layouts' });
      continue;
    }
    accepted.push({
      absolutePath,
      canonicalPath: encodeLayoutPath(relativeToRoot),
      recordID: decodeRecordID(fileName.slice(0, -'.xml'.length)),
    });
  }
  return { accepted, skipped };
}
function ensureUniqueRecordIDs(acceptedEntries) {
  const pathsByRecordID = new Map();
  for (let entryIndex = 0; entryIndex < acceptedEntries.length; entryIndex += 1) {
    const entry = acceptedEntries[entryIndex];
    if (!pathsByRecordID.has(entry.recordID)) {
      pathsByRecordID.set(entry.recordID, []);
    }
    pathsByRecordID.get(entry.recordID).push(entry.canonicalPath);
  }
  const collisions = [];
  for (const [recordID, paths] of pathsByRecordID.entries()) {
    if (paths.length > 1) {
      collisions.push({ record_id: recordID, paths: paths.slice().sort() });
    }
  }
  if (collisions.length > 0) {
    collisions.sort((left, right) => left.record_id.localeCompare(right.record_id));
    throw setupFailure(
      'duplicate_record_id',
      'duplicate layout record_id values across different paths',
      collisions,
    );
  }
}
function buildDraftPayloads(acceptedEntries, branchName, snapshotVersion) {
  let totalBytes = 0;
  const drafts = [];
  for (let entryIndex = 0; entryIndex < acceptedEntries.length; entryIndex += 1) {
    const entry = acceptedEntries[entryIndex];
    const fileSize = fs.statSync(entry.absolutePath).size;
    if (fileSize > PER_FILE_LIMIT_BYTES) {
      throw setupFailure('file_too_large', 'layout file exceeds the 8 MiB limit: ' + entry.canonicalPath);
    }
    totalBytes += fileSize;
    if (totalBytes > TOTAL_CONTENT_LIMIT_BYTES) {
      throw setupFailure('content_too_large', 'dirty layout content exceeds the 30 MiB limit');
    }
    const content = fs.readFileSync(entry.absolutePath, 'utf8');
    drafts.push({
      service: 'rebelmouse',
      entity_type: 'layout',
      record_id: entry.recordID,
      branch: branchName,
      snapshot_version: snapshotVersion,
      files: [{ name: entry.canonicalPath, content }],
    });
  }
  return drafts;
}
async function readResponseText(response) {
  if (response.body === null || response.body === undefined) {
    return '';
  }
  const responseReader = response.body.getReader();
  const responseChunks = [];
  let responseBytes = 0;
  while (true) {
    const chunk = await responseReader.read();
    if (chunk.done) {
      break;
    }
    responseBytes += chunk.value.byteLength;
    if (responseBytes > RESPONSE_BODY_LIMIT_BYTES) {
      await responseReader.cancel();
      throw httpFailure(response.status, 'invalid_response', 'draft batch response is too large');
    }
    responseChunks.push(Buffer.from(chunk.value));
  }
  return Buffer.concat(responseChunks).toString('utf8');
}
function isValidDraftBatchResponse(responseBody, drafts) {
  if (responseBody === null || typeof responseBody !== 'object' || Array.isArray(responseBody)) {
    return false;
  }
  if (!Array.isArray(responseBody.drafts) || responseBody.drafts.length !== drafts.length) {
    return false;
  }
  for (let entryIndex = 0; entryIndex < responseBody.drafts.length; entryIndex += 1) {
    const entry = responseBody.drafts[entryIndex];
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) return false;
    if (typeof entry.record_id !== 'string' || entry.record_id === '' || typeof entry.branch_id !== 'string' || entry.branch_id === '' || typeof entry.updated_at !== 'string' || entry.updated_at === '') {
      return false;
    }
    if (entry.record_id !== drafts[entryIndex].record_id) return false;
  }
  return true;
}
async function pushDraftBatch(origin, draftToken, drafts) {
  const bodyText = JSON.stringify({ drafts });
  if (Buffer.byteLength(bodyText) > REQUEST_BODY_LIMIT_BYTES) {
    throw setupFailure('content_too_large', 'serialized draft batch body exceeds the 32 MiB limit');
  }
  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response = null;
  let responseText = '';
  try {
    try {
      response = await fetch(origin + BATCH_PATH, {
        method: 'PATCH',
        redirect: 'error',
        headers: {
          Authorization: 'Bearer ' + draftToken,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: bodyText,
        signal: controller.signal,
      });
    } catch (requestFailure) {
      const timedOut = requestFailure !== null && requestFailure.name === 'AbortError';
      throw httpFailure(undefined, timedOut ? 'request_timeout' : 'request_failed', timedOut ? 'draft batch request timed out' : 'draft batch request failed');
    }
    try {
      responseText = await readResponseText(response);
    } catch (responseFailure) {
      if (responseFailure instanceof PreviewError) {
        throw responseFailure;
      }
      const timedOut = responseFailure !== null && responseFailure.name === 'AbortError';
      throw httpFailure(response.status, timedOut ? 'request_timeout' : 'response_failed', timedOut ? 'draft batch request timed out' : 'draft batch response could not be read');
    }
  } finally {
    clearTimeout(timeoutHandle);
  }
  let responseBody = null;
  if (responseText !== '') {
    try {
      responseBody = JSON.parse(responseText);
    } catch (parseFailure) {
      responseBody = null;
    }
  }
  if (!response.ok) {
    const errorEnvelope = responseBody !== null && typeof responseBody === 'object' ? responseBody : {};
    const errorCode = typeof errorEnvelope.error === 'string' ? errorEnvelope.error : 'http_error';
    const errorMessage = typeof errorEnvelope.message === 'string' ? errorEnvelope.message : 'draft batch request failed';
    throw httpFailure(response.status, errorCode, errorMessage, errorEnvelope.details, errorEnvelope.committed);
  }
  if (!isValidDraftBatchResponse(responseBody, drafts)) {
    throw httpFailure(response.status, 'invalid_response', 'draft batch response is invalid');
  }
  return responseBody;
}
function buildPushed(drafts, responseBody) {
  const pushed = [];
  for (let draftIndex = 0; draftIndex < drafts.length; draftIndex += 1) {
    const draft = drafts[draftIndex];
    const result = responseBody.drafts[draftIndex];
    pushed.push({
      path: draft.files[0].name,
      record_id: result.record_id,
      branch_id: result.branch_id,
      updated_at: result.updated_at,
    });
  }
  return pushed;
}
function buildSummary(branchName, tokenFacts, snapshotVersion, pushed, skipped) {
  const encodedBranch = encodeURIComponent(branchName);
  const encodedUserID = encodeURIComponent(tokenFacts.userId);
  return {
    branch: branchName,
    site_domain: tokenFacts.siteDomain,
    user_id: tokenFacts.userId,
    snapshot_version: snapshotVersion,
    pushed,
    skipped,
    preview: {
      branch: branchName,
      draft_user_id: tokenFacts.userId,
      url_template: 'https://' + tokenFacts.siteDomain + '/<site-path>?branch=' + encodedBranch + '&rmvcs_draft=' + encodedUserID,
    },
  };
}
async function run() {
  const scriptArguments = process.argv.slice(2);
  if (scriptArguments.length < 1 || scriptArguments.length > 2) {
    throw setupFailure('usage', 'usage: node preview-drafts.js <draft-token> [path]');
  }
  const draftToken = scriptArguments[0];
  const targetArgument = scriptArguments[1];
  const tokenFacts = decodeDraftToken(draftToken);
  const repositoryRoot = findRepositoryRoot();
  const branchName = currentBranch(repositoryRoot);
  const layoutRoot = resolveLayoutRoot(repositoryRoot);
  const target = resolveTarget(repositoryRoot, layoutRoot, targetArgument);
  const snapshotVersion = readSnapshotVersion(repositoryRoot);
  const targetPathSpec = toPosix(path.relative(repositoryRoot, target.absolutePath));
  const dirtyPaths = collectDirtyPaths(repositoryRoot, targetPathSpec);
  const classification = classifyDirtyPaths(repositoryRoot, layoutRoot, dirtyPaths);
  ensureUniqueRecordIDs(classification.accepted);
  if (classification.accepted.length > MAX_DRAFT_COUNT) {
    throw setupFailure('too_many_drafts', 'more than 200 dirty layouts cannot be pushed in one batch');
  }
  const drafts = buildDraftPayloads(classification.accepted, branchName, snapshotVersion);
  if (drafts.length === 0) {
    return buildSummary(branchName, tokenFacts, snapshotVersion, [], classification.skipped);
  }
  const origin = 'https://' + tokenFacts.siteDomain;
  const responseBody = await pushDraftBatch(origin, draftToken, drafts);
  const pushed = buildPushed(drafts, responseBody);
  return buildSummary(branchName, tokenFacts, snapshotVersion, pushed, classification.skipped);
}
function reportFailure(failure) {
  const error =
    failure instanceof PreviewError
      ? failure
      : new PreviewError(2, 'unexpected_error', 'draft preview failed');
  const envelope = {};
  if (error.status !== undefined) {
    envelope.status = error.status;
  }
  envelope.error = error.code;
  envelope.message = error.message;
  if (error.details !== undefined) {
    envelope.details = error.details;
  }
  if (error.committed !== undefined) {
    envelope.committed = error.committed;
  }
  process.stderr.write(JSON.stringify(envelope, null, 2) + '\n');
  process.exitCode = error.exitCode;
}
function main() {
  run()
    .then((summary) => {
      process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
      process.exitCode = 0;
    })
    .catch(reportFailure);
}
module.exports = {
  decodeDraftToken,
  encodePathComponent,
  decodeRecordID,
  encodeLayoutPath,
  ensureUniqueRecordIDs,
  pushDraftBatch,
  buildPushed,
  buildSummary,
};
if (require.main === module) {
  main();
}
