# Changelog

All notable changes to `@workerkit/core` are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the package adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.3.26] - 2026-11-09

### Added

- Human approval reads. `approvals_list` lists the approval requests raised for the workers a key reaches, with their decision and execution states, counts for the filtered scope and the account's approval capabilities; `approval_get` reads one request's exact proposed fields, decision notes, revision thread and execution result. Both need `readRuns`. `worker_approvals_get` (`readWorkers`) reads a worker's configured approval mode, selected tools and expiry and marks the requirements it inherits from the account, a policy group or a parent worker. Decisions stay with a person in the dashboard: core ships no approve, decline, revise or cancel tool. The workers profile serves 129 tools and the decision profile 28.
- `kit_update` accepts `approvalPolicy` with `mode`, `tools` and an optional `expiresAfterHours` to set the human-review requirement new installs receive; the kit `content` guidance documents the same field for `kit_validate`, `kit_publish` and `kit_replace`, and `kit_install_preview` reports the installed `approvalPolicy`.

### Changed

- `worker_tool_call` and `worker_tool_invocation` describe the `pending_approval` status: the call is parked with `executed: false` and a `result.approvalId` to read with `approval_get`, nothing has reached the app, and the key must not be reused or changed to bypass review.

## [0.3.25] - 2026-11-06

### Changed

- App connection guidance uses each live recipe's browser setup URL, preserving account and operator
  context through sign-in. Human-held credentials stay in the browser; callers re-read connection
  status after setup instead of treating an opened link as success.
- Direct credential connections remain available through `app_connect`.
- The backend contract is pinned to commit `f8dd68c76c3d060e88088f9a07f775df4e44d875`.

## [0.3.24] - 2026-11-05

### Added

- Company Knowledge timeline tools: `knowledge_timeline` reads dated items, `knowledge_timeline_status`
  changes an item's status, and `knowledge_timeline_enable` controls account activation. These tools
  use the dedicated Knowledge profile and its existing read/manage scopes.
- Personal kit visibility on publish and replace, and the `personal` flag on `kit_make_private`.
  Personal kits are visible to their creator and account Admins; private kits are shared with the account.

### Changed

- The backend contract is pinned to commit `9532ac1cf3c0ef35a79b8859c6a43b9219644abc`.
- Knowledge documentation explains independent timeline activation, paid extraction, retention and reader permissions.

## [0.3.23] - 2026-11-03

### Added

- `uploadWorkerFile(client, managerKey, tokenId, { name, contentType, bytes })` uploads one PDF, PNG or JPEG file of up to 7 MiB for a worker and returns the `{ kind: "file", fileId }` reference that a run takes. It reserves the upload with the API, checks that the signed destination is HTTPS on the storage host and that the ticket carries exactly the signed headers, sends the bytes without the manager key and without following redirects, finalizes the file, and revokes the reservation when any later step fails. `FileUploadError` names the failed step in `code` and, when the API refused the reservation or the finalize step, carries its status, error code and message in `upstream`. `MAX_INPUT_FILES`, `MAX_INPUT_FILE_BYTES`, `MAX_INPUT_RUN_BYTES`, `FileInput`, `WorkerFileStatus` and `FileUploadFailure` are exported with it.
- `worker_run` and each `run_bulk` entry accept `inputs`, up to three finalized file references for a hosted language worker, and both tools take an `idempotencyKey` that travels as the `Idempotency-Key` header rather than in the body. A run with files requires the key: repeating it with the same request returns the original run, and a changed request is refused with `idempotency_conflict`.
- `worker_file_storage_get` and `worker_file_storage_set` read and choose a worker's private file-intake storage, platform or a customer bucket with a delegated service account (`readWorkers`; writes need `manageAppsAndWorkers` and an account Admin). `worker_file_get` reads an upload's metadata and lifecycle status (`readWorkers`), and `worker_file_delete` revokes an upload and removes its stored content (`runWorkers`). The reserve and finalize routes are deliberately not tool descriptors, so file bytes and upload URLs stay out of model-visible tools and results. The workers profile serves 126 tools.

### Changed

- The backend contract is pinned to commit `71a13a508e6cf34fa1e2781d928d7eadf76a3718`, the release that added worker file intake.

## [0.3.22] - 2026-10-29

### Changed

- `action_worker_options` without `app` returns the app inventory only, and `action_worker_create` requires an explicit `app` or `actionSpec`: there is no implicit app or hidden starter tool set. Slack prerequisites apply only to selected Slack tools, `app: customApi` returns setup metadata rather than selectable tools, and the README describes the same inventory-first flow.
- `worker_tools` reports `invocationSource`, `effect`, `idempotencyRequired`, `keyFormat`, `workerCallsSupported` and `invocationManagerScopes` for each tool. `worker_tool_call`, its `idempotencyKey` parameter and `worker_tool_invocation` describe the key and receipt rules per source: native and MCP writes need a unique key and their reads none, while every private API operation, including reads, needs `managePrivateApiApps` with `invokeActions` and a `v1:<Unix timestamp>:<32-hex UUID>` key and leaves a receipt. Reusing a key with identical arguments replays the journal and never resends.
- The workers, decision and directory instructions and the `kit_authoring_guide` description are shorter and separate advice, simple creation and custom drafting: fetch only the relevant `kit_authoring_guide` sections and per-app `kit_vocabulary` and `kit_app_tools` reads, reuse unchanged help, and treat the Manager tool list as management rather than the worker's business-app inventory. `workerkit_about` serves missing product context rather than a mandatory first read.
- `kit_app_tools`, `kit_vocabulary` and `kit_validate` say that `purpose: decision` returns three shortcut recipes rather than a source ceiling, that `requires` is one operation-gate contribution rather than full authorization, that `canPublish` checks validity rather than whether grants fit the job, and that `effectivePermissions` and `defaultedApps` need review because defaults may include writes. `decision_worker_create` says that recipes are shortcuts to the general catalog and that `confidenceFloor` is a routing threshold which never replaces labels with `unclear`.
- The kit `content` description says that an Action kit needs an explicit `actionSpec`, that Language kits may set `apps: []`, that explicit `apps` are preferred because `appCodes` defaults may grant writes, that one kit installs one worker and that `recommendedKit` installs nothing. `worker_permissions_set` says that `apps` is the native app set, that private API bindings stay on the dashboard with MCP tool bindings, and never to send `mcp:<slug>` entries. Kit references and `kit_install.githubSelection` no longer mention legacy numeric ids or a legacy single-account fallback.

## [0.3.21] - 2026-10-29

### Added

- Company Knowledge: `knowledge_sources` discovers the workers whose retained reports a key may read, `knowledge_search` runs a deterministic lexical search or browses by filters, `knowledge_get` reads complete versioned report or structured content with offset continuation, and `knowledge_changes` reconciles new, corrected and withdrawn outputs through a durable cursor. All four require the new `readKnowledge` scope. Retrieval returns retained reports only, never app data, transcripts or a worker run.
- `knowledge_configuration_get` and `knowledge_configuration_set` read and replace activation, enrolled sources, structured-output publication, history start and reader grants. They require the new `manageKnowledge` scope, account administrator authority and an unrestricted credential. Existing keys gain neither scope without explicit re-scoping.
- The `knowledge` profile serves those six tools for the dedicated Knowledge MCP mount, with its own instructions; the workers and decision profiles do not carry them. The backend contract gains the `KNOWLEDGE-01` coverage rule for evidence, cursor and configuration guidance.
- `kit_install`, `decision_worker_create` and `action_worker_create` results carry creation guidance: show `workerUrl`, follow `setupActions` (each with a message, the apps involved and a URL or next tool), resolve blocked or unknown readiness before `nextCall`, and treat a saved worker as unproven until it runs. The `decision_worker_create` output schema declares `connectAppsUrl` and `setupActions`.
- `workerkit_about` joins the decision profile, which now serves 25 tools, so a compact connection can explain WorkerKit and lead a user into a first worker.

### Changed

- `mcp_server_discover` is titled Refresh MCP Server Tools and says that it changes the saved tool catalog from upstream and is for the creator or an account Admin; `mcp_server_get` is the saved read. `mcp_server_create` explains that initial discovery is included when credentials are available or no authentication is needed, so a successful registration needs no second refresh.
- `app_connect` reports failed MCP discovery after credential storage as a nonfatal warning and says that only new account MCP apps need `mcp_server_create`. `apps_list` points to `api_apps_list` for API apps and to `mcp_servers_list` for unpublished own servers.
- The Workers REST instructions describe the Company Knowledge scopes and tools and where their MCP mount lives, describe the product as Decision, Language and Action workers chained into workflows, and say that the spec includes the anonymous discovery reads.
- Management descriptions open with the key_info preflight: call it before the session's first management call, verify scopes and worker reach, and treat the user's request as never expanding credential authority. The manager and decision instructions lead with the same rule and with first-job help.
- `workerkit_about` and its `section` parameter lead the user into a first worker and point creation at the authenticated Workers tools; the directory instructions do the same.
- `action_worker_options`, `action_worker_create` and `kit_install_preview` say that Slack tools need an active fixed bot and that creation must not be submitted without one, while ordinary missing app connections can be resolved after creation. `worker_deploy` says that deployment never requests a manual run and that a failed deployment saves none of its model or ceilings; `account_usage` says that wallet balance alone is not readiness; `worker_get` names the `personal_connection_not_shared` readiness issue; `mcp_server_create` asks to check `apps_list` and `mcp_servers_list` for an app that already covers the job.

### Security

- Update `undici` to 7.30.1, which fixes a TLS certificate validation bypass when `Agent` drops TLS options, cache poisoning and cross-user disclosure through cross-origin redirects, and several denial-of-service issues in the HTTP client (GHSA-2m5v-pch6-74hx, GHSA-4w7w-5xrc-9h26 and related advisories).

## [0.3.20] - 2026-10-21

### Added

- `activity_feed` reads the runs, app calls and configuration changes of the workers a key reaches as one newest-first, cursor-paged feed with one flat row shape; `kind`, `outcome`, `workerId`, `since` and `until` narrow it. App calls go back as far as the plan's log window, reported as `callsSinceUtc`. `activity_summary` counts the same activity over a window, with the busiest apps and tools. Both require `readRuns`.
- `account_spend` reads this UTC day's and month's run spend with its split by worker, day and model, on the basis the budget gates use. The wallet's own charges for the month are included when the key reaches the whole account. Requires `manageBudgets`.

### Changed

- Public kit publishing is temporarily paused. `kit_validate`, `kit_publish`, `kit_replace` and `kit_relist` say so, and the `visibility` parameter tells agents to send `private` explicitly, because an omitted visibility means public and is refused. The manager and directory instructions carry the same rule.
- `kits_search` and `publisher_get` explain that public publisher identity is hidden: `publisherName` is empty, `publisherSlug` is null and `isOfficialPublisher` is false, public publisher profiles return 404 and the `publisher` filter matches nothing. Owners still manage their own publisher profile.

## [0.3.19] - 2026-10-21

### Added

- Nine API-app authoring tools list, read, validate, preview, create and update account-private definitions, and publish, inspect and revoke immutable versions. Authoring requires a live account Admin and the explicit `managePrivateApiApps` scope. Draft edits preserve optimistic revisions; publication never upgrades worker bindings or creates a public listing.
- `worker_bindings_get` and `worker_bindings_set` read and set a worker's grants to call other workers after install. One atomic alias map fills, re-points or clears grants; a declared kit slot supplies its own operations and Action tools; an unchanged live grant keeps its revision. Reads ride `readWorkers`; the write requires the new `manageAppsAndWorkers` scope.
- `worker_permissions_set` replaces an existing worker's app set in the vocabulary `worker_permissions_get` returns, plus the contact stance, blocked sender categories, timeframes and child budget. A stance changes only when the call sends `allowAll`. Requires `manageAppsAndWorkers` and a live account Admin; rules, identities and MCP tool bindings remain dashboard-only.
- `managePrivateApiApps` and `manageAppsAndWorkers` join `managerScopes`. Existing keys gain `managePrivateApiApps` only through explicit re-scoping. Keys that held every earlier scope when `manageAppsAndWorkers` was introduced carry it; other existing keys need an account admin to add it.
- The backend contract's guidance coverage gains `APIAPP-01`, which pins the API-app safety guidance: Admin authority, no credentials in definitions, offline validation and preview, reviewed revisions and irreversible revocation.

### Changed

- `worker_permissions_get`, `worker_get`, `run_get`, `kit_install_preview` and `kit_install` point to the new tools for binding slots and changing access.
- `worker_permissions_get` reports messaging `providers` and the Firecrawl and Nimble `capabilities` a worker holds, so its output writes back unchanged.
- `kit_install` returns no worker API key. Trigger signing secrets are still returned once.
- Quality receipt guidance separates code-computed `executionChecks` from model `systemReview` diagnostics and notes that runtime and app failure counts can overlap.

## [0.3.18] - 2026-10-17

### Added

- `schedule_create` and `schedule_update` accept `daysOfWeek` on `DailyAtTime` schedules: the local weekdays the schedule fires on, as full English day names. An update that omits it keeps the current days. An occurrence on a restricted day that is missed past its local firing date expires without a run, and schedule responses list the selected days by canonical name.

## [0.3.17] - 2026-10-17

### Added

- `worker_quality_get`, `worker_quality_set` and `worker_quality_preview` read, save and check a worker's acceptance criteria, settings revision, three quality gates and capability availability. A manager key can switch Quality and suggestions on where available and switch any gate off; enabling automatic improvement or shared learning, and the paid improvement controls, stay in the owner dashboard. Receipts that carry a `qualityEvaluation` get concise interpretation guidance; other receipts are unchanged.
- Kit content may declare `evaluationSpec`, public acceptance criteria that `kit_update` can replace, `kit_install_preview` shows and `kit_install` copies with all three gates off.
- Workers can call other workers. A kit declares up to ten `workerSlots`, each naming by alias another worker the installed worker may call, with the target's model type and the operations it may use. `kit_validate` returns `workerTools`, the exact tool names and schemas those slots expose, and `kit_authoring_guide` gains the `workers` section. `kit_install_preview` and `kit_get` list a kit's slots.
- `kit_install` takes `workerBindings`, a map from slot alias to the UUID of an installed worker in the same account. An install without bindings succeeds, but an unbound required slot reports the readiness issue `worker_slots_pending` and runs are skipped until the slot is bound in the dashboard's Apps and workers. `worker_get` names that issue.
- `run_get` accepts `includeContent: false` to read a receipt's metadata and `contentReferences` without its reports. Receipts carry `initiator`, `origin`, `relationship` (`questionContinuation` or `workerCall`) and `workerCalls`, and `workers_list` reports `lastRun.initiator`. A fleet key appears as an id, name and prefix snapshot, never a credential; `worker_run` attributes the run to the exact fleet key and its accountable user.
- `run_events` returns `hasMore` and `retainedSinceUtc`, and says to drain the pages and then read `run_get` for the authoritative result and cost.

### Changed

- `run_cancel` and `run_events` explain that a canceled run with `finishedAtUtc: null` is still settling and that cancellation does not roll back app effects or prove an interrupted write failed.
- `run_get` describes the optional `digestStructured.result` business result and its `validationError`, and `run_clear_digest` also clears `digestStructured`, including a result's data and evidence. `contentWithheld` is explained as unreadable in this response, not an empty result.
- `worker_permissions_get` names the dashboard section Apps and workers.
- `worker_deploy` and `kit_install` describe `transcriptRetention` as `redacted7d` or `off`, and `run_transcript` says that new deployments keep a 7-day transcript by default.

## [0.3.16] - 2026-10-12

### Changed

- Tool definitions, schemas, HTTP adapters and guidance are generated from the backend-owned agent contract, with hash and source parity checks. Exports include backend contract provenance.
- Shorter tool text preserves existing names, input/output schemas and annotations. Shared instructions and explicit scope metadata are available to consumers.
- Manager scope prose renders from the same metadata, including checkout ownership and deployment implied by kit-install settings.
- Detailed decision and hybrid interpretation accompanies classified `worker_run` and `run_get` results, reducing catalog repetition. `toolDocumentation` retains the full text for offline help and REST; pre-call warnings stay in tool descriptions. Raw response data is unchanged.
- Publication and publication reruns require the `workerkit` account.

### Fixed

- Scope guidance distinguishes automatic scope additions from authorized edits to existing keys; expansion beyond an agent grant requires fresh consent.
- Guidance keeps restricted-key 404 results uncertain, distinguishes human-approved spending ceilings from fleet budgets, and explains hybrid wallet charges and linked follow-on runs accurately.
- Restored model-alias resolution, classification wait restrictions, install-answer behavior, publisher bio limits and kit-edit/deletion consequences from the REST contract. REST-only long polling remains separate from MCP inputs.
- Fleet ceiling guidance counts model costs independently of wallet charges, including BYOK. Kit update guidance states that renaming preserves the existing slug.

## [0.3.15] - 2026-10-10

### Added

- `workers_list` accepts `ownerUserId` and returns each worker's owner. A key held by an account Admin can oversee the whole fleet, while a Member's key reaches only that member's own workers. `key_info` reports the key's subject (`subjectUserId`, `accountWideAuthority`) and says that removing the member or changing their role invalidates the key.

### Changed

- `action_worker_create` and `decision_worker_create` need the `createWorkers` scope instead of `publishKits` and `installKits`; keys that held both already carry `createWorkers`.
- A manager key can be limited to selected workers. `key_info` reports `allWorkers` and `workerIds`; `workers_list`, `fleet_health`, `runs_feed`, `fleet_pulse` and `deployments_list` show only those workers, and any other worker or run id is `404 not_found`, exactly like one that does not exist. A worker the key creates (`kit_install`, cloning, Action and Decision creation) joins its selection, `kit_publish` from a source worker needs that worker in the selection, and `worker_delete` and `worker_set_enabled` refuse with `409 sub_workers_outside_key` when the cascade would reach past it.

### Removed

- `kit_stats`, the per-kit adoption read.
- Download counts from the `kits_search`, `kit_get` and `publisher_get` descriptions (`downloadCount`, `totalDownloads`).

## [0.3.14] - 2026-10-09

### Added

- `worker_timezone_set` sets a worker's own timezone, which its local dates, the local times in its app results and the times in its reports follow. It recomputes the daily schedules that follow the worker, leaves schedules that have their own timezone unchanged, and needs the `manageSchedules` scope.
- `kit_install`, `decision_worker_create` and `action_worker_create` take `timeZoneId` to set the new worker's timezone, and tell the agent to ask the worker's creator for it rather than guess it from connected calendars. Omitted, the worker uses UTC.
- `support_request_create` contacts WorkerKit support on the user's behalf about an error the agent cannot fix, a bug, an app WorkerKit does not offer yet, or a general question, and returns a `PE-XXXXXX` reference. It needs no scope, but the key must belong to an active user of the account, who receives the reply by email. WorkerKit keys and bearer tokens in the subject and message are redacted before the request leaves the process.

### Changed

- `schedule_create` and `schedule_update` say that a schedule's own timezone only decides when it fires, and point to `worker_timezone_set` for the worker's timezone.
- `worker_permissions_get` says that no tool changes a worker's permissions: the agent tells the user what to switch on under the worker's Apps & access on the dashboard, then reads the permissions again to confirm.

## [0.3.13] - 2026-10-08

### Changed

- Tool descriptions cover Action workers wherever a worker's kind matters. `worker_get` and `workers_list` list all four `modelType` values (`language`, `decision`, `hybrid` and `none` for an Action worker), and `worker_get` names the `readiness.canInvoke` flag. `worker_run`, `worker_deploy`, `instruction_get`, `instruction_set`, `schedule_create`, `models_list`, `deployments_list`, `deployment_get`, `fleet_health` and `kit_install` say how an Action worker answers them, and `kits_search`, `kit_install_preview`, `kit_authoring_guide`, `kit_app_tools` and `workerkit_about` name the Action kind.
- The five Action tools describe every parameter, the shape of a call's answer, the refusals that come before the app is reached, and when a refused write is retried under a new key.
- `kit_validate`, `kit_publish` and `kit_replace` describe an Action kit's content: `modelType: "none"`, an `actionSpec` of 1-64 tools, and no model, schedules, triggers, category slots or `appCodes`.
- `app_connect` and `app_disconnect` point to `apps_list` for the current provider codes instead of listing them.
- The hybrid worker guide's notes on `models_list` and input validation are brought up to date.

## [0.3.12] - 2026-10-07

### Added

- Action workers: `action_worker_options`, `action_worker_create`, `worker_tools`, `worker_tool_call` and `worker_tool_invocation` create workers that run explicitly selected app tools without a model or deployment, and call those tools with idempotency keys and readable receipts under the new `invokeActions` scope. `kit_install` takes `slackConnectionId` to pin an action kit's Slack bot, and the directory tools accept the `none` model type for action kits.
- Slack setup discovery: `app_slack_workspaces` lists connected workspaces with their saved token capabilities, and `app_slack_conversations` finds channel and DM IDs with bounded, cursor-based paging, under the `discoverAppResources` scope.
- `kit_authoring_guide` accepts `section: "state"`, covering Records, the independent memory options and focused context retrieval.

### Changed

- Memory and kit descriptions separate recent-run summaries (`memoryProfile`), injected owner rules and facts, and worker-saved facts that later runs must search for (`selfFactsEnabled`). Records, WorkerKit-owned structured storage granted through app permissions, is separate from all three.
- `app_connect` and `app_disconnect` no longer list `krisp`: Krisp now connects as the curated MCP app `mcp:krisp`.
- `executeTool` parses the input of descriptors marked `strictInput` against their schema and throws before any request when it is invalid or has unknown fields. `worker_run` and `run_bulk`, including each bulk entry, are now strict, so an unsupported control such as the retired `preview` can no longer be dropped silently and start a real run.
- `kit_app_tools` and `kit_vocabulary` document each app tool's `argsSchema` and `decisionSource` result mapping, for decision sources beyond the built-in recipes.

## [0.3.11] - 2026-10-06

### Added

- `decisionProfileId` chooses the classifier a decision or hybrid worker uses, independently of its language model: as a kit default (`kit_validate`, `kit_publish`, `kit_update`, `kit_replace`), on `decision_worker_create`, `worker_deploy` and `deployment_update`, and for a single run on `worker_run` or `run_bulk`. Omitted, the configured classifier applies (Jev by default).
- `run_bulk` accepts `sourceArgs`, `answers` and `maxItems` per worker, as `worker_run` does.

### Changed

- `models_list` documents its `decisionProfiles` list: the enabled classifiers, such as Jev and OpenAI Decisions, with their prices and capabilities.

## [0.3.10] - 2026-10-06

### Added

- GitHub setup discovery: `app_github_accounts`, `app_github_repos` and `app_github_branches` find connected accounts, repositories and branches before installation, under the explicit `discoverAppResources` scope. They return setup metadata only, never repository content or credentials.

### Changed

- `kit_install` documents that a GitHub kit needs an explicit `githubSelection` when the key has `discoverAppResources` (older keys keep the single-account fallback), and `kit_install_preview` describes the `githubSetup` block it returns.

## [0.3.9] - 2026-10-06

### Added

- `kit_install` accepts `githubSelection`: the GitHub accounts a new worker may use, each with all of its repositories or 1-500 selected repository IDs. Selections are validated before the request, and an empty account list is sent as-is to leave GitHub setup for later. `kit_install_preview` lists the connected accounts in `githubAccounts`.

### Changed

- `onboarding_get` documents how the spend policy counts settled cost, BYOK fees and active reservations, when its daily and monthly windows reset, and how a refusal at the human-approved ceiling differs from the fleet budget.
- `app_connect` and `app_disconnect` list `nimble` among the credential providers.

## [0.3.8] - 2026-09-29

### Added

Adds worker_decision_set with strict classifier, answer and revision inputs. Hybrid instruction and receipt contracts preserve classification, agent evidence, separate usage and actual wallet charges. Explicit worker_run waits use a bounded per-request timeout; POST requests remain non-retryable.

### Fixed

- Reserve authentication and computed headers regardless of casing; keep anonymous discovery free of bearer credentials.
- Exclude credentials and query strings from request logs; cancel active requests and retry waits promptly.
- Validate client resource limits and reject credential-bearing base URLs.
- Update Undici to the patched 7.29.1 release.

### Changed

- Build clean package contents and validate versions, release notes, installed packages and release tags before publication.
- Publish npm packages with provenance and attach the package to a matching GitHub Release.

## [0.3.7] - 2026-09-20

### Added

- **`onboarding_get`**, **`wallet_get`**, **`wallet_checkout_create`**, and
  **`wallet_checkout_get`**.
- Checkout uses a required idempotency header and explicit human payment
  confirmation.

### Changed

- Descriptors can provide operation-specific headers; computed client headers,
  including authentication, retain precedence.

## [0.3.6] - 2026-09-20

### Added

- **`decision_worker_create`** with typed questions, source recipes, and an
  output schema; decision-authoring guide and discovery use the existing read
  tools. Creation returns `tokenId` for existing lifecycle commands and rejects
  unknown controls.

### Changed

- Anonymous descriptors discard supplied credentials at the shared execution
  boundary.
- Decision receipts describe source coverage, exact answers and references,
  omitted rows, and separate corpus probability from confidence.
- **`worker_run`** and **`run_get`** remove duplicated structured rows from the
  LLM projection when `decision.decisions` already carries the same rows. Raw
  API receipts remain unchanged.
- Package text and compiler output are pinned to LF so Windows and CI produce
  the same release tarball.

## [0.3.5] - 2026-09-19

### Changed

- A decision run's `decisions[]` rows carry `item`: the fields the model judged,
  as the kit's `state` names them (a subject, a sender, a preview), beside the
  `answers` — the evidence a reader works from, with the `id` still there to
  re-fetch the rest. `openQuestions[]` now lists every escalated item — a
  rule's hit as well as a below-floor call — named by those fields rather than
  by an id. Descriptor text only: no tool or field is added or removed.

### Removed

- **`worker_run.preview`** and **`deployment_update.decisionMode`** — Preview
  mode is gone from the platform: every decision run is live and its routing
  table's actions execute. The server ignores a `preview` sent by an older
  client, so do not rely on it for a dry run; `instruction_get` no longer
  reports a mode, the per-item rows say `executed` / `ok` on every run, and the
  outcome line opens with "Judged" or "Ranked" rather than a mode word. The
  descriptions that contrasted live with preview no longer do:
  `kit_install_preview` and `worker_deploy` simply say the table acts from the
  worker's first run.

## [0.3.4] - 2026-09-18

### Added

- **`worker_run`** takes `answers` on a decision worker: values laid over the
  worker's stored install answers for THIS run only, never saved. It is how
  one caller names a searcher kit's target without touching the worker's
  setup, so two callers sharing a worker never see each other's. The map is
  validated against the kit's own form the way `instruction_set` validates it
  and bound the way the run will bind it, so a row that cannot bind (a
  category clashing with a built-in option, a ladder outside 2–10 levels) is a
  400 naming it here rather than a run that fails later. A list question takes
  a JSON array string or `;`-separated rows, and a question left unnamed keeps
  its stored answer or the kit's default.

### Changed

- **`worker_run`**'s `sourceArgs` names relative window bounds, `after:
  "-14d"` or `endDate: "+48h"`, which the platform resolves when the read
  runs. That is the form to use for "the last N days" instead of computing a
  date in the caller.
- The `decision` block on **`run_get`** and a waited **`worker_run`** carries
  `model`, the decision-model version that actually answered, worth citing
  when behaviour changes, and `answersOverride`, the per-run answers the run
  was minted with.
- `findings[]` in that block is led by the source's own caveat when a read was
  partial or withheld, a rate-limited mailbox or a firewall rule, so "nothing
  found" is never trusted over a page that was never fully read.
- **`instruction_set`**'s `answers` and **`kit_install`**'s `decisionAnswers`
  take `;`-separated list rows as well as one per line, and say that clearing
  a question falls back to its default where the kit ships one.

## [0.3.3] - 2026-09-18

### Added

Decision workers, reachable outside the dashboard for the first time. A
decision worker judges items with a typed decision model and routes them by a
fixed table — no prose, no model turns; its "instruction" is that table plus
the questions its installer answers, and its run is a receipt of decisions.
It reaches the same verbs a language worker does, in its own shape, so the
registry still ships 79 manager and 9 anonymous descriptors.

- **`worker_run`** takes `preview` (this run reports and acts on nothing,
  whatever the deployment's mode), `sourceArgs` (narrow what is decided about)
  and `maxItems` on a decision worker, and refuses `prompt` / `modelSlug`
  there with `409 not_language_worker` — the mirror refusal, `409
  not_decision_worker`, guards a language worker against the other four.
  `waitSeconds` (0–55) holds the call until the run settles and answers the
  settled receipt; omit it and the answer is the just-minted receipt, exactly
  as before.
- **`run_get`** and a waited **`worker_run`** carry a `decision` block on a
  decision run: outcome, confidence, per-item rows with the rule that fired and
  the action taken, findings and openQuestions. It is run content, so it needs
  `readRuns` and comes back withheld without it.
- **`instruction_get`** answers a decision worker with its routing table as
  sentences, its install questions with their current answers, the ones still
  pending (a pending question blocks both deploy and run) and the live/preview
  mode. `optionsFor` asks one `appPick` question for its live options from the
  worker's own connected app — never a 4xx: an app that cannot answer returns
  an empty list with a warning saying why. The tool sent no query parameters
  before, so it passes them through now.
- **`instruction_set`** takes `answers` instead of `content` there — a partial
  map, where `''` clears one. Same `manageInstructions` scope either way, and
  the two are mutually exclusive.

The authoring and install fields for the kits that carry these workers:

- **`kit_install`** takes `decisionAnswers` (the preview's `decisionSetup`
  questions, by key).
- **`deployment_update`** takes `decisionMode`: `live` (the default — the
  routing table's actions execute) or `preview` (every run reports what it
  would do and acts on nothing).
- **`kits_search`** takes `modelType` (`language` | `decision`) and its cards
  carry it; `directory_overview` answers the `modelTypes` vocabulary.
- `kit_publish` / `kit_validate` / `kit_replace` content names `decisionSpec`
  and `modelType`, and `kit_install_preview`, `kit_get`, `worker_deploy` and
  `models_list` describe the decision-kit fields and refusals
  (`decision_setup_pending`) they already carried.

### Changed

- **`worker_get`** reports `modelType` and, on a decision worker,
  `decisionPendingSetup` — the install questions still blank. It is the field
  that says which of the above a call will accept.
- **`worker_deploy`**'s model refusals are named as the server sends them
  today: `400 invalid_model` and `400 model_tier_gated`, replacing
  `model_unavailable` / `model_tier` in the description.
- **`instruction_set`**'s `content` is now optional, so `jobSentence`,
  `whenToUse` and `description` can be changed on their own without resending
  the whole instruction. It was mandatory before, which the `answers` path also
  needed lifted.
- A description pass across both registries: the shared notes (grading,
  delivery, cloning, deployment, the new-scope note) and the longest tool
  descriptions say the same contract in fewer words. No parameter, path, body
  or annotation changed with it.

## [0.3.2] - 2026-09-12

### Added

Five manager descriptors: the fleet-operations lane. Reading the state of a
fleet took a crawl over `workers_list`, `worker_get` and `runs_feed`; the
account's headroom, a run's raw process log, fan-out and deletion were not
reachable from the toolset at all. The registry now ships 79 manager and 9
anonymous descriptors.

- **`fleet_health`** is the digest to brief from. A fleet operated from a chat
  window rots quietly: workers installed but never deployed while their
  schedules sit enabled, deployments paused with due times drifting into the
  past, runs that ended by asking a question nobody saw, last runs refused at
  the gate. One call returns the counts plus typed sections (`blocked`,
  `notDeployed`, `overdueSchedules`, `awaitingInput`, `lastRunAttention`), each
  row naming the worker and the fix. Paused and expired workers are counted,
  never listed. The question preview inside `awaitingInput` is run content and
  needs `readRuns`; the rest rides `readWorkers`.
- **`account_usage`** is the headroom read: plan tier, worker slots,
  hosted-deployment slots, the wallet's spendable balance with the top-up URL to
  hand a human, the plan's request windows and settled run spend — so a 402 on
  `kit_install`, `worker_deploy` or a scheduled run is something an agent plans
  around rather than discovers. Rides `readWorkers`.
- **`run_transcript`** reads a run's stored LLM process log, the raw record
  behind the digest, which was readable only in the dashboard. It is opt-in per
  deployment (`transcriptRetention`) and kept for 7 days, so the description
  teaches the agent to read the receipt's `transcriptAvailable` first and to
  expect 404 `no_transcript` as the normal answer on a worker that never opted
  in. Rides `readRuns`.
- **`run_bulk`** fans one prompt out across up to 20 workers in one call, each
  named by `workerId` (preferred) or its deprecated `tokenId`, on a window of
  its own (2 calls a minute, 20 an hour per account). Like `worker_clone_bulk`
  it is not atomic and reports per item — and unlike it, a miss never aborts
  the batch: an unknown id, a missing deployment or a cap already hit lands on
  that item and the loop goes on. A Skipped receipt counts as a success (a run
  was minted; its `skipReason` says why it did not start). Rides `runWorkers`.
- **`worker_delete`** removes a worker. Deleting existed only in the WorkerKit
  dashboard, so an agent could create workers — `kit_install`, `worker_clone` —
  and never remove one, which also left `kit_install`'s 402 worker-cap wall
  with no fix an agent could apply. It is permanent and not reversible by any
  call: the key stops working, the schedules stop, and the instruction, memory,
  deployment and delivery destinations go. Two things the description teaches
  because an agent gets them wrong by default: deleting an orchestrator deletes
  its sub-workers too (`subWorkersDeleted` says how many), and
  `worker_set_enabled` with `enabled:false` is the reversible thing to reach
  for when someone says "stop" or "turn off". Run receipts survive; the freed
  slot is the fix for 402 `limit_exceeded`. Requires the new `deleteWorkers`
  scope.

### Changed

- **`workers_list`** takes filters — `status`, `deployed`, `readiness`, `q` —
  and answers `totalWorkers` (the unfiltered count, so an empty page is
  readable). Every row now carries `readiness`, and `lastRun` carries
  `skipReason` and `errorCode`.
- **`runs_feed`** and **`worker_runs`**: `awaitingInput` joined the status
  filter and the outcome vocabulary. The server always accepted it; the closed
  enum here did not, which made the questions a fleet was waiting on
  unreachable from the feed.
- **`budget_get`** and **`budget_set`**: `maxConcurrentRuns` is set by the
  account's plan — Free 5, Pro 20, Team 50, Enterprise uncapped — rather than
  fixed at 1, and stays absent from `budget_set` because raising it is an
  upgrade. It bounds runs started on demand; **`schedule_create`** and
  **`schedule_update`** now say that a schedule never overlaps itself whatever
  the plan allows, and **`worker_run`** points to `run_bulk` for fan-out.
- **`worker_set_enabled`** now names itself as the reversible half of the pair,
  so the permanent one is never picked by accident, and spells out that
  stopping an orchestrator cascades to its sub-workers while re-enabling brings
  back only the parent.
- **`kit_install`** names `worker_delete` as the second way out of the 402
  worker-cap wall, to be proposed only with the person's agreement.

### Note

`worker_delete` needs the new `deleteWorkers` scope. Like every scope younger
than the manager-key surface, a key minted before it existed does not carry
it — including one minted with "all" — so a 403 there is fixed by an account
admin re-scoping the key, never by retrying.

## [0.3.1] - 2026-09-11

### Added

Six manager descriptors: the hosted-deployment lane. Deploying a worker existed
only in the WorkerKit dashboard, so a worker installed through the API, MCP or
the CLI was created fully configured and could never run — its schedules never
fired and `worker_run` answered 409 `not_deployed` with nothing in the toolset
able to fix it. The registry now ships 74 manager and 9 anonymous descriptors.

- **`worker_deploy`** puts a worker on the hosted runtime: pick the model and
  the per-run / per-day spend ceilings, or send nothing and take the kit's
  recommended model with the platform defaults. Its refusals are the deploy
  gauntlet and each names its fix — no instruction, an app still unconnected,
  an unfunded wallet, a model the account's tier cannot reach.
- **`deployment_get`** and **`deployments_list`** read one deployment or every
  deployed worker on the account — the fleet answer to which workers can
  actually run. A worker in `workers_list` but not here is inert.
- **`deployment_update`** changes a live deployment (model, reasoning,
  transcript retention, ceilings) and pauses or resumes it. Pause is the
  reversible stop that keeps the model and the ceilings.
- **`worker_undeploy`** takes a worker off the runtime, keeping the worker, its
  instruction, memory, schedules and its own key.
- **`models_list`** is the model picker the deployment calls need: what this
  account may deploy on, priced per million tokens, with the reasoning
  vocabulary each model accepts and the providers the account holds its own key
  for.

### Changed

- **`kit_install`** takes `deploy` and `deployment`, so installing and deploying
  are one call. A deploy refused after the install still returns 201 with
  `deploymentError` naming what to fix — the worker exists either way, so the
  fix is `worker_deploy`, never a second install.
- **`workers_list`** and **`worker_get`** now describe the `deployment` field
  each worker carries, and that `null` there means the worker will never run
  whatever its readiness says.

### Note

The deployment writes need the new `manageDeployments` scope. Like every scope
younger than the manager-key surface, a key minted before it existed does not
carry it — including one minted with "all" — so a 403 there is fixed by an
account admin re-scoping the key, never by retrying.

## [0.3.0] - 2026-09-10

### Added

Twenty-five manager descriptors and four anonymous ones — the about read, the
kit-authoring lane, the connected-apps lane and the account's own MCP servers.
The registry now ships 68 manager and 9 anonymous descriptors.

- **About WorkerKit (anonymous, on the Directory server).** `workerkit_about`,
  what WorkerKit is and when an agent should reach for it, written for the
  agent and served one section at a time (index, why, operate, access, cost,
  start): the request shapes that call for a worker, how a fleet is operated
  from an agent's seat, the access model, the money rules, and how to connect
  from an MCP host, a REST host or a terminal. First in the directory registry,
  so it is the first tool a client lists.
- **Authoring reads (anonymous, on the Directory server).** `kit_authoring_guide`,
  the guide for writing a kit served one section at a time (schema, rules,
  skill, slots, instruction, example, selfcheck); `kit_vocabulary`, the live
  permission vocabulary — every app's tool keys, fields and axes, the vendor
  tiles, the capability slots, the browse categories and the platform MCP apps a
  kit may bind; `app=<code>` returns one surface with its vendors and tools
  (name, description, whether it writes, and the operation keys that unlock
  it); and `kit_app_tools`, the explorer — every app with the tools a worker
  gets on it, each with its description and the operation key that unlocks it,
  in one read.
- **Connected apps (manager, `manageConnections` scope; the read on
  `readWorkers`).** `apps_list` — which apps an operator can use right now, in
  the kit vocabulary, with a recipe per provider saying how to connect it
  (credential fields, or the dashboard page for an OAuth sign-in) and every
  connection as one uniform row; `app_connect` — connect a provider by
  credential (validated live, stored encrypted, never returned); `app_disconnect`.
- **Model keys (same scope).** `model_keys_list`, `model_key_set`,
  `model_key_delete` — the account's own model-provider API keys.
- **Custom MCP servers (same scope; the reads on `readWorkers`).** How an app
  the platform does not offer reaches a worker: `mcp_server_create` registers
  an MCP server as the account's own custom MCP app, with the credential in the
  same call (probed live, stored encrypted, never returned) and its tools
  discovered; `mcp_server_set_tools` enables the tools a job needs, which
  publishes the server so `apps_list` shows it and a kit can bind it in
  `content.mcpServers`; `mcp_servers_list`, `mcp_server_get`,
  `mcp_server_discover` (with the stored credential) and `mcp_server_delete`.
  A register is atomic: a rejected credential or a URL that does not answer as
  an MCP server leaves nothing behind.
- `worker_get` now returns `apps[]`: every enabled app with its connection state
  and the providers serving it.
- **Kit authoring (manager, `publishKits` scope).** `kit_validate` (the dry run:
  every gate's verdict at once plus the manifest that would publish),
  `kit_publish` (from content or from an owned worker), `kit_update`,
  `kit_replace`, `kit_unpublish`, `kit_relist`, `kit_make_private`,
  `kit_delete`, `kit_scan_get`, `my_kits_list`, `publisher_get_mine`,
  `publisher_set`. A private kit installed with `kit_install` is how a worker
  is created from scratch on this surface.
- **`worker_permissions_get`** (`readWorkers`): what a worker may touch, in the
  same `apps[]` / `categorySlots[]` shape a kit's content takes, with rule
  counts.

### Changed

- The directory tools' shared note now says the mount can neither install nor
  publish, and points at the authoring reads — and at `mcp_server_create` for an
  app the platform does not offer.
- `app_connect` on one of the account's own MCP servers registered with
  `credentialScope: "account"` sets the one shared credential; `app_disconnect`
  removes it. An org-wide platform MCP app still answers `managed_by_admin`.

## [0.2.1] - 2026-09-10

### Fixed

- 0.2.0 was published without the `delivery_secret_rotate` descriptor (42
  manager descriptors instead of 43). 0.2.1 is the complete build; 0.2.0 is
  deprecated.

## [0.2.0] - 2026-09-10

### Added

Twenty-one manager tool descriptors, bringing the MCP and CLI surface to parity
with the Workers Management REST API. The registry now ships 43 manager and
5 anonymous descriptors.

- **Key.** `key_info`: what the presented key is and which scopes it carries.
  The call to make first.
- **Fleet-wide runs.** `runs_feed`, one account-wide cursor-paged feed that
  `wait` turns into a long poll, and `fleet_pulse`, every run in flight (capped
  at 100).
- **Two-way runs.** `run_question` and `run_answer`. A run that needs something
  from its owner ends by asking; answering mints a linked follow-on run, so the
  run id changes. The follow-on passes the same pre-flight checks and can come
  back Skipped, in which case the question can be answered again. A chain at
  `maxChainDepth` records the answer and refuses with `chain_limit`; two
  simultaneous answers resolve with `answer_in_progress`.
- **Run-result deliveries.** `delivery_list`, `delivery_channels`,
  `delivery_create`, `delivery_update`, `delivery_secret_rotate` and
  `delivery_delete`. Sends are platform-level and at most once, availability is
  judged at account level, a worker holds at most five destinations, and
  `channel` is immutable after create. The `webhook` channel takes `target.url`
  (https, public addresses only), returns `signingSecret` once on create and on
  rotate, and receives the typed run event. `failureOnly` covers everything that
  needs attention: failures, a run waiting on an answer, and on a webhook,
  refused runs (delivered as `run.blocked`, once per worker per reason per day).
- **Instruction history.** `instruction_versions`, `instruction_version_get` and
  `instruction_restore`. Restore appends a new current version, so a rollback is
  itself reversible.
- **Creation by cloning.** `worker_clone_preview`, `worker_clone` and
  `worker_clone_bulk`. A clone carries only permissions a human already approved
  on the source; schedules arrive disabled, agent-authored facts stay behind, a
  webhook destination arrives unarmed until its secret is rotated, and the raw
  key is shown once. Bulk is capped at 20 per call and is not atomic: read
  `items[]`.
- **Budgets.** `budget_get`, `budget_set`, `fleet_budget_get` and
  `fleet_budget_set`. Omitted fields are unchanged, a fleet ceiling is removed
  with its `clear…` flag, and zero means stop. A breach refuses runs and pauses
  nothing, so every worker's own key keeps working. `budget_set` also carries the
  question timeout (`awaitInputTimeoutMinutes`, `clearAwaitInputTimeout`).

## [0.1.3] - 2026-08-17

### Changed

- First release published through npm trusted publishing (OIDC from GitHub
  Actions), so this version carries a **provenance attestation** linking the
  published tarball to the commit and workflow that built it. No npm token is
  involved in releases from here on. No code changes.

## [0.1.2] - 2026-08-17

### Changed

- Documentation only: links to the Terms of Service, Privacy Policy, Acceptable
  Use Policy and Security Overview, a note that the MIT licence covers the
  software rather than use of the hosted API, and broader npm keywords. No code
  or API changes.

## [0.1.1] - 2026-08-16

### Fixed

- Documentation: the `baseUrl` examples in the README and `ClientOptions`
  referenced a host that does not exist. They now show the public API host,
  `https://api.workerkit.ai`. No runtime behavior changed — `baseUrl` has always
  been caller-supplied.

## [0.1.0] - 2026-08-16

### Added

- Initial release.
- `WorkerKitClient` (HTTP client): per-attempt timeout under a whole-call
  deadline, bounded retries for idempotent methods, streamed response-size cap
  (`ResponseTooLargeError`), quota/Retry-After header extraction, structured
  logging hooks, request-id correlation.
- Tool-descriptor registry: 22 authenticated fleet-management tools and
  5 anonymous kits-directory tools (`allDescriptors`, `byName`), with zod input
  schemas and MCP-compatible behavior annotations.
- `executeTool`: the single descriptor-to-wire execution path shared by every
  consumer.
- Envelope helpers (`isSuccess`, `quotaSuffix`, `retryAfterSuffix`) and the
  `scrubSecrets` log-redaction helper.
