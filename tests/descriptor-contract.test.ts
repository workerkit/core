import { describe, expect, it } from "vitest";
import {
  allDescriptors,
  byName,
  directoryDescriptors,
  executeTool,
  manageDescriptors,
  z,
  type ApiResult,
  type PortEdenClient,
  type ToolDescriptor,
} from "../src/index.js";

// The wire contract, pinned per descriptor: for all 139 tools, executeTool
// against a recording fake client must produce exactly the {method, path,
// query/opts, body} the live server produces today. Expected values are
// derived from the server suite's manage-tools/directory tests so the two
// suites agree — a change that breaks one must break both.

interface RecordedCall {
  method: string;
  path: string;
  opts: { params?: Record<string, unknown>; body?: unknown; token?: string; signal?: AbortSignal; headers?: Record<string, string> };
}

const OK_RESULT: ApiResult = {
  status: 200,
  data: { ok: true },
  quota: { limit: null, used: null, remaining: null, retryAfter: null },
  requestId: "test",
};

function recordingClient(): { client: PortEdenClient; calls: RecordedCall[] } {
  const calls: RecordedCall[] = [];
  const record = (method: string) => async (path: string, opts: RecordedCall["opts"] = {}) => {
    calls.push({ method, path, opts });
    return OK_RESULT;
  };
  const client = {
    get: record("get"),
    post: record("post"),
    patch: record("patch"),
    put: record("put"),
    delete: record("delete"),
  } as unknown as PortEdenClient;
  return { client, calls };
}

async function run(
  descriptor: ToolDescriptor,
  params: Record<string, unknown>,
  token?: string
): Promise<RecordedCall> {
  const { client, calls } = recordingClient();
  await executeTool(client, descriptor, params, token !== undefined ? { token } : {});
  expect(calls).toHaveLength(1);
  return calls[0];
}

function d(name: string): ToolDescriptor {
  const descriptor = byName(name);
  if (!descriptor) throw new Error(`descriptor not found: ${name}`);
  return descriptor;
}

const RUN_ID = "0f8fad5b-d9cb-469f-a165-70867728950e";
const OPERATOR_ID = "6e6f6f70-0000-4000-8000-000000000001";
const RESOURCE_ID = "6e6f6f70-0000-4000-8000-000000000002";

describe("registry", () => {
  it("ships exactly 131 manager + 8 anonymous descriptors, names unique, byName agrees", () => {
    expect(manageDescriptors).toHaveLength(131);
    expect(directoryDescriptors).toHaveLength(8);
    expect(allDescriptors).toHaveLength(139);
    const names = allDescriptors.map((x) => x.name);
    expect(new Set(names).size).toBe(139);
    for (const descriptor of allDescriptors) {
      expect(byName(descriptor.name)).toBe(descriptor);
    }
    expect(byName("nonexistent_tool")).toBeUndefined();
    for (const descriptor of manageDescriptors) expect(descriptor.auth).toBe("manager");
    for (const descriptor of directoryDescriptors) expect(descriptor.auth).toBe("anonymous");
  });

  it("pins {auth, method} for every one of the 139 descriptors", () => {
    // The full name → auth/method table. A new/renamed tool or a changed verb
    // must show up here explicitly — no descriptor ships with an unpinned method.
    expect(
      allDescriptors.map((x) => `${x.name} ${x.auth} ${x.method}`).sort()
    ).toEqual(
      [
        "worker_file_get manager get", "worker_file_delete manager delete", "worker_file_storage_get manager get", "worker_file_storage_set manager put",
        "api_apps_list manager get",
        "api_app_get manager get",
        "api_app_create manager post",
        "api_app_update manager put",
        "api_app_validate manager post",
        "api_app_preview manager post",
        "api_app_publish manager post",
        "api_app_version_get manager get",
        "api_app_version_revoke manager delete",
        "action_worker_options manager get",
        "action_worker_create manager post",
        "worker_tools manager get",
        "worker_quality_get manager get",
        "approvals_list manager get", "approval_get manager get", "worker_approvals_get manager get",
        "knowledge_timeline manager post",
        "knowledge_timeline_status manager put",
        "knowledge_timeline_enable manager put",
        "knowledge_sources manager get",
        "knowledge_search manager post",
        "knowledge_get manager get",
        "knowledge_changes manager get",
        "knowledge_configuration_get manager get",
        "knowledge_configuration_set manager put",
        "worker_quality_set manager patch",
        "worker_quality_preview manager post",
        "worker_tool_call manager post",
        "worker_tool_invocation manager get",
        "app_slack_workspaces manager get",
        "app_slack_conversations manager get",
        "decision_worker_create manager post",
        "onboarding_get manager get",
        "wallet_get manager get",
        "wallet_checkout_create manager post",
        "wallet_checkout_get manager get",
        "support_request_create manager post",
        "key_info manager get",
        "workers_list manager get",
        "worker_get manager get",
        "worker_run manager post",
        "run_bulk manager post",
        "runs_feed manager get",
        "fleet_pulse manager get",
        "fleet_health manager get",
        "account_usage manager get",
        "account_spend manager get",
        "activity_feed manager get",
        "activity_summary manager get",
        "worker_runs manager get",
        "run_get manager get",
        "run_events manager get",
        "run_transcript manager get",
        "run_question manager get",
        "run_answer manager post",
        "run_cancel manager post",
        "run_clear_digest manager delete",
        "run_score manager put",
        "memory_get manager get",
        "memory_add manager post",
        "memory_update manager patch",
        "memory_delete manager delete",
        "worker_timezone_set manager put",
        "schedules_list manager get",
        "schedule_create manager post",
        "schedule_update manager patch",
        "schedule_delete manager delete",
        "delivery_list manager get",
        "delivery_channels manager get",
        "delivery_create manager post",
        "delivery_update manager patch",
        "delivery_secret_rotate manager post",
        "delivery_delete manager delete",
        "instruction_get manager get",
        "instruction_set manager put",
        "worker_decision_set manager put",
        "instruction_versions manager get",
        "instruction_version_get manager get",
        "instruction_restore manager post",
        "worker_set_enabled manager post",
        "worker_delete manager delete",
        "kit_install_preview manager get",
        "kit_install manager post",
        "worker_clone_preview manager post",
        "worker_clone manager post",
        "worker_clone_bulk manager post",
        "budget_get manager get",
        "budget_set manager patch",
        "fleet_budget_get manager get",
        "fleet_budget_set manager patch",
        "worker_permissions_get manager get",
        "worker_permissions_set manager put",
        "worker_bindings_get manager get",
        "worker_bindings_set manager patch",
        "models_list manager get",
        "deployments_list manager get",
        "deployment_get manager get",
        "worker_deploy manager post",
        "deployment_update manager patch",
        "worker_undeploy manager delete",
        "publisher_get_mine manager get",
        "publisher_set manager put",
        "my_kits_list manager get",
        "kit_validate manager post",
        "kit_publish manager post",
        "kit_update manager patch",
        "kit_replace manager put",
        "kit_scan_get manager get",
        "kit_unpublish manager post",
        "kit_relist manager post",
        "kit_make_private manager post",
        "kit_delete manager delete",
        "apps_list manager get",
        "app_github_accounts manager get",
        "app_github_repos manager get",
        "app_github_branches manager get",
        "app_connect manager post",
        "app_disconnect manager delete",
        "model_keys_list manager get",
        "model_key_set manager put",
        "model_key_delete manager delete",
        "mcp_servers_list manager get",
        "mcp_server_get manager get",
        "mcp_server_create manager post",
        "mcp_server_discover manager post",
        "mcp_server_set_tools manager put",
        "mcp_server_delete manager delete",
        "workerkit_about anonymous get",
        "directory_overview anonymous get",
        "kits_search anonymous get",
        "kit_get anonymous get",
        "kit_authoring_guide anonymous get",
        "kit_vocabulary anonymous get",
        "kit_app_tools anonymous get",
        "publisher_get anonymous get",
      ].sort()
    );
  });
});

/** The body as it leaves the process: JSON.stringify drops undefined-valued keys. */
function wireBody(body: unknown): unknown {
  return JSON.parse(JSON.stringify(body));
}

describe("manager wire contract (mirrors the server manage-tools suite)", () => {
  it("workers_list GETs the fleet root, filters straight through as query", async () => {
    const c = await run(d("workers_list"), {}, "pe_mgr_unit_test");
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/manage/workers");
    expect(c.opts.params).toEqual({});
    expect(c.opts.token).toBe("pe_mgr_unit_test");

    const f = await run(d("workers_list"), { status: "active", deployed: false, readiness: "blocked", q: "invoice" });
    expect(f.path).toBe("/api/manage/workers");
    expect(f.opts.params).toEqual({ status: "active", deployed: false, readiness: "blocked", q: "invoice" });
  });

  it("activity reads preserve filters, cursor and defaults on their GET routes", async () => {
    const workerId = "44444444-4444-4444-8444-444444444444";
    const params = z.object(d("activity_feed").schema).parse({
      kind: "call", outcome: "blocked", workerId, since: "2026-10-20T00:00:00Z", until: "2026-10-21T00:00:00Z", cursor: "older-page",
    });
    const feed = await run(d("activity_feed"), params, "manager");
    expect(feed).toEqual({ method: "get", path: "/api/manage/workers/activity", opts: { params: { ...params, limit: 20 }, token: "manager" } });
    const summary = await run(d("activity_summary"), { workerId, since: params.since, until: params.until }, "manager");
    expect(summary.path).toBe("/api/manage/workers/activity/summary");
    expect(summary.opts.params).toEqual({ workerId, since: params.since, until: params.until });
    for (const invalid of [{ kind: "2" }, { kind: "delivery" }, { outcome: "ok,attention" }, { outcome: "pending" }, { limit: 101 }, { workerId: "42" }]) {
      expect(z.object(d("activity_feed").schema).safeParse(invalid).success).toBe(false);
    }
  });

  it("fleet_health, account_usage and account_spend GET their account-wide routes with an empty query", async () => {
    const h = await run(d("fleet_health"), {});
    expect(h.method).toBe("get");
    expect(h.path).toBe("/api/manage/workers/fleet/health");
    expect(h.opts.params).toEqual({});

    const u = await run(d("account_usage"), {});
    expect(u.method).toBe("get");
    expect(u.path).toBe("/api/manage/workers/account/usage");
    expect(u.opts.params).toEqual({});

    const spend = await run(d("account_spend"), {}, "manager");
    expect(spend).toEqual({ method: "get", path: "/api/manage/workers/account/spend", opts: { params: {}, token: "manager" } });
  });

  it("runs_feed and worker_runs both accept awaitingInput as a status", () => {
    for (const name of ["runs_feed", "worker_runs"]) {
      const status = d(name).schema.status as z.ZodTypeAny;
      expect(status.safeParse("awaitingInput").success).toBe(true);
      expect(status.safeParse("cancelled").success).toBe(false);
    }
  });

  it("key_info GETs the key-info route with an empty query", async () => {
    const c = await run(d("key_info"), {}, "pe_mgr_unit_test");
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/manage/workers/key-info");
    expect(c.opts.params).toEqual({});
    expect(c.opts.token).toBe("pe_mgr_unit_test");
  });

  it("worker_get embeds tokenId in the path and sends no query", async () => {
    const c = await run(d("worker_get"), { tokenId: 7 });
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/manage/workers/7");
    expect(c.opts.params).toEqual({});
  });

  it("quality settings carry the revision and keep fixture checks separate from updates", async () => {
    const settings = z.object(d("worker_quality_set").schema).strict();
    expect(settings.safeParse({ tokenId: 7, expectedRevision: 3, automaticImprovementEnabled: true }).success).toBe(false);
    expect(settings.safeParse({ tokenId: 7, expectedRevision: 3, sharedLearningEnabled: true }).success).toBe(false);
    expect(settings.safeParse({ tokenId: 7, expectedRevision: 3, improvementPolicy: {} }).success).toBe(false);
    const get = await run(d("worker_quality_get"), { tokenId: 7 });
    expect([get.method, get.path, get.opts.params]).toEqual(["get", "/api/manage/workers/7/quality", {}]);
    const spec = { schemaVersion: 1, criteria: [] };
    const update = await run(d("worker_quality_set"), { tokenId: 7, expectedRevision: 3, evaluationSpec: spec });
    expect([update.method, update.path, wireBody(update.opts.body)]).toEqual([
      "patch", "/api/manage/workers/7/quality", { expectedRevision: 3, evaluationSpec: spec },
    ]);
    const preview = await run(d("worker_quality_preview"), { tokenId: 7, spec, evidence: [] });
    expect([preview.method, preview.path, preview.opts.body]).toEqual([
      "post", "/api/manage/workers/7/quality/preview", { spec, evidence: [] },
    ]);
  });

  it("keeps quality findings conditional and raw receipts unchanged", () => {
    const descriptor = d("run_get");
    const receipt = { status: "Succeeded", qualityEvaluation: { status: "unknown" } };
    expect(descriptor.footer!(receipt, {})).toContain("Unknown means unverified, not pass");
    expect(descriptor.footer!(receipt, {})).toContain("code-computed executionChecks");
    expect(descriptor.footer!(receipt, {})).toContain("do not add them");
    expect(descriptor.footer!(receipt, {})).not.toContain("Hybrid classifies");
    expect(descriptor.footer!({ status: "Succeeded" }, {})).toBeUndefined();
    expect(descriptor.footer!({ ...receipt, contentWithheld: true }, {})).toBeUndefined();
  });

  it("worker_run POSTs prompt/modelSlug only (tokenId stays in the path)", async () => {
    const c = await run(d("worker_run"), { tokenId: 7, prompt: "do the thing" });
    expect(c.method).toBe("post");
    expect(c.path).toBe("/api/manage/workers/7/run");
    expect(c.opts.body).toEqual({
      prompt: "do the thing", modelSlug: undefined,
      sourceArgs: undefined, maxItems: undefined, waitSeconds: undefined,
    });
  });

  it("worker_run carries a decision worker's overrides on the same run route", async () => {
    const c = await run(d("worker_run"), {
      tokenId: 7, sourceArgs: { status: "open", after: "-14d" },
      answers: { "target-name": "Acme Corp" }, maxItems: 20, waitSeconds: 30,
    });
    expect(c.method).toBe("post");
    expect(c.path).toBe("/api/manage/workers/7/run");
    expect(c.opts.body).toEqual({
      prompt: undefined, modelSlug: undefined,
      sourceArgs: { status: "open", after: "-14d" },
      answers: { "target-name": "Acme Corp" }, maxItems: 20, waitSeconds: 30,
    });
    // The per-run answers must survive JSON.stringify as their own key: a
    // decision run minted without them silently falls back to the worker's
    // stored setup, which is the bug this pins shut.
    expect(wireBody(c.opts.body)).toEqual({
      sourceArgs: { status: "open", after: "-14d" },
      answers: { "target-name": "Acme Corp" }, maxItems: 20, waitSeconds: 30,
    });
  });

  it("instruction_get passes optionsFor as a query param; instruction_set PUTs content or answers", async () => {
    const bare = await run(d("instruction_get"), { tokenId: 7 });
    expect(bare.method).toBe("get");
    expect(bare.path).toBe("/api/manage/workers/7/instruction");
    expect(bare.opts.params).toEqual({ optionsFor: undefined });

    const options = await run(d("instruction_get"), { tokenId: 7, optionsFor: "target-folder" });
    expect(options.path).toBe("/api/manage/workers/7/instruction");
    expect(options.opts.params).toEqual({ optionsFor: "target-folder" });

    const answers = await run(d("instruction_set"), {
      tokenId: 7, answers: { "urgent-label": "Urgent", caution: "" },
    });
    expect(answers.method).toBe("put");
    expect(answers.path).toBe("/api/manage/workers/7/instruction");
    expect(wireBody(answers.opts.body)).toEqual({ answers: { "urgent-label": "Urgent", caution: "" } });
  });

  it("worker_runs strips tokenId from the query but keeps the filters", async () => {
    const c = await run(d("worker_runs"), { tokenId: 7, status: "failed", page: 2, pageSize: 10 });
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/manage/workers/7/runs");
    expect(c.opts.params).toEqual({ status: "failed", page: 2, pageSize: 10 });
  });

  it("runs_feed is account-wide: no worker id in the path, filters straight through as query", async () => {
    const c = await run(d("runs_feed"), { status: "settled", cursor: "opaque-cursor", limit: 50 });
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/manage/workers/runs");
    expect(c.opts.params).toEqual({ status: "settled", cursor: "opaque-cursor", limit: 50 });
  });

  it("fleet_pulse GETs the account pulse with an empty query", async () => {
    const c = await run(d("fleet_pulse"), {});
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/manage/workers/fleet/pulse");
    expect(c.opts.params).toEqual({});
  });

  it("run_get / run_cancel / run_clear_digest address runs by UUID", async () => {
    const g = await run(d("run_get"), { runId: RUN_ID });
    expect(g.method).toBe("get");
    expect(g.path).toBe(`/api/manage/workers/runs/${RUN_ID}`);
    expect(g.opts.params).toEqual({});

    const c = await run(d("run_cancel"), { runId: RUN_ID });
    expect(c.method).toBe("post");
    expect(c.path).toBe(`/api/manage/workers/runs/${RUN_ID}/cancel`);
    expect(c.opts.body).toEqual({});

    const del = await run(d("run_clear_digest"), { runId: RUN_ID });
    expect(del.method).toBe("delete");
    expect(del.path).toBe(`/api/manage/workers/runs/${RUN_ID}/digest`);
    // DELETE sends no body (executeTool contract).
    expect(del.opts.body).toBeUndefined();
  });

  it("run_transcript GETs the run's transcript with an empty query", async () => {
    const c = await run(d("run_transcript"), { runId: RUN_ID });
    expect(c.method).toBe("get");
    expect(c.path).toBe(`/api/manage/workers/runs/${RUN_ID}/transcript`);
    expect(c.opts.params).toEqual({});
  });

  it("run_bulk POSTs the workers array to the account-wide bulk route and nothing else", async () => {
    const WORKER_ID = "7c9e6679-7425-40de-944b-e07fc1f90ae7";
    const workers = [
      { workerId: WORKER_ID, prompt: "chase invoices" },
      { tokenId: 7, modelSlug: "gemini-2.5-flash" },
    ];
    const c = await run(d("run_bulk"), { workers });
    expect(c.method).toBe("post");
    expect(c.path).toBe("/api/manage/workers/runs/bulk");
    expect(wireBody(c.opts.body)).toEqual({ workers });
  });

  it("run_bulk sends the submission key as an Idempotency-Key header and keeps per-worker file inputs in the body", async () => {
    const workers = [{ tokenId: 7, prompt: "process the invoice", inputs: [{ kind: "file", fileId: RUN_ID }] }];
    const c = await run(d("run_bulk"), { workers, idempotencyKey: "bulk-submission-1" }, "manager");
    expect(c.path).toBe("/api/manage/workers/runs/bulk");
    expect(wireBody(c.opts.body)).toEqual({ workers });
    expect(c.opts.headers).toEqual({ "Idempotency-Key": "bulk-submission-1" });
    const plain = await run(d("run_bulk"), { workers: [{ tokenId: 7 }] });
    expect(plain.opts.headers).toEqual({});
    for (const invalid of [
      { workers: [{ tokenId: 7, inputs: [{ kind: "json", value: {} }] }] },
      { workers: [{ tokenId: 7, inputs: Array.from({ length: 4 }, () => ({ kind: "file", fileId: RUN_ID })) }] },
      { workers: [{ tokenId: 7 }], idempotencyKey: "short" },
    ]) {
      await expect(run(d("run_bulk"), invalid)).rejects.toThrow();
    }
  });

  it("the worker file tools address the worker's files route, with no query and no DELETE body", async () => {
    const storage = await run(d("worker_file_storage_get"), { tokenId: 3 }, "manager");
    expect(storage).toEqual({ method: "get", path: "/api/manage/workers/3/files/storage", opts: { params: {}, token: "manager" } });

    const customer = await run(d("worker_file_storage_set"), {
      tokenId: 3, ownership: "customer", bucket: "acme-worker-intake", serviceAccount: "wk-0123456789abcdef01234567@acme.iam.gserviceaccount.com",
    }, "manager");
    expect(customer.method).toBe("put");
    expect(customer.path).toBe("/api/manage/workers/3/files/storage");
    expect(wireBody(customer.opts.body)).toEqual({ ownership: "customer", bucket: "acme-worker-intake", serviceAccount: "wk-0123456789abcdef01234567@acme.iam.gserviceaccount.com" });
    // An omitted bucket and service account stay off the wire.
    const platform = await run(d("worker_file_storage_set"), { tokenId: 3, ownership: "platform" });
    expect(wireBody(platform.opts.body)).toEqual({ ownership: "platform" });

    const status = await run(d("worker_file_get"), { tokenId: 3, fileId: RUN_ID }, "manager");
    expect(status).toEqual({ method: "get", path: `/api/manage/workers/3/files/${RUN_ID}`, opts: { params: {}, token: "manager" } });

    const revoked = await run(d("worker_file_delete"), { tokenId: 3, fileId: RUN_ID });
    expect(revoked.method).toBe("delete");
    expect(revoked.path).toBe(`/api/manage/workers/3/files/${RUN_ID}`);
    expect(revoked.opts.body).toBeUndefined();

    // Strict inputs: a malformed id, an unknown field or an out-of-range worker never reach the wire.
    for (const invalid of [{ tokenId: 3, fileId: "not-a-uuid" }, { tokenId: 3, fileId: RUN_ID, extra: true }, { tokenId: 0, fileId: RUN_ID }]) {
      await expect(run(d("worker_file_get"), invalid)).rejects.toThrow();
    }
    expect(z.object(d("worker_file_storage_set").schema).strict().safeParse({ tokenId: 3, ownership: "shared" }).success).toBe(false);
  });

  it("run_score PUTs the grade, and null (clear) survives as null rather than being dropped", async () => {
    const set = await run(d("run_score"), { runId: RUN_ID, score: 40 });
    expect(set.method).toBe("put");
    expect(set.path).toBe(`/api/manage/workers/runs/${RUN_ID}/score`);
    expect(set.opts.body).toEqual({ score: 40 });

    const cleared = await run(d("run_score"), { runId: RUN_ID, score: null });
    expect(cleared.opts.body).toEqual({ score: null });
  });

  it("run_events strips runId from the query, keeps afterSeq/limit", async () => {
    const c = await run(d("run_events"), { runId: RUN_ID, afterSeq: 41, limit: 100 });
    expect(c.method).toBe("get");
    expect(c.path).toBe(`/api/manage/workers/runs/${RUN_ID}/events`);
    expect(c.opts.params).toEqual({ afterSeq: 41, limit: 100 });
  });

  it("run_question GETs the question route with an empty query; run_answer POSTs {answer} to /input", async () => {
    const q = await run(d("run_question"), { runId: RUN_ID });
    expect(q.method).toBe("get");
    expect(q.path).toBe(`/api/manage/workers/runs/${RUN_ID}/question`);
    expect(q.opts.params).toEqual({});

    const a = await run(d("run_answer"), { runId: RUN_ID, answer: "Use the Acme account." });
    expect(a.method).toBe("post");
    // The answer route is /input, NOT /question — reading and answering are different paths.
    expect(a.path).toBe(`/api/manage/workers/runs/${RUN_ID}/input`);
    expect(a.opts.body).toEqual({ answer: "Use the Acme account." });
    // runId stays in the path; the body carries the answer alone.
    expect(a.opts.body).not.toHaveProperty("runId");
  });

  it("memory_get GETs the memory block with an empty query", async () => {
    const c = await run(d("memory_get"), { tokenId: 3 });
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/manage/workers/3/memory");
    expect(c.opts.params).toEqual({});
  });

  it("memory_add routes kind=rule and kind=fact to their endpoints with a text-only body", async () => {
    const rule = await run(d("memory_add"), { tokenId: 3, kind: "rule", text: "Always CC finance." });
    expect(rule.method).toBe("post");
    expect(rule.path).toBe("/api/manage/workers/3/memory/rules");
    expect(rule.opts.body).toEqual({ text: "Always CC finance." });

    const fact = await run(d("memory_add"), { tokenId: 3, kind: "fact", text: "Fiscal year starts in Feb." });
    expect(fact.path).toBe("/api/manage/workers/3/memory/facts");
    expect(fact.opts.body).toEqual({ text: "Fiscal year starts in Feb." });
  });

  it("memory_update PATCHes the item with only the mutable fields", async () => {
    const c = await run(d("memory_update"), { tokenId: 3, itemId: 12, status: "retired" });
    expect(c.method).toBe("patch");
    expect(c.path).toBe("/api/manage/workers/3/memory/items/12");
    expect(c.opts.body).toEqual({ text: undefined, status: "retired", scope: undefined });
  });

  it("memory_delete / schedule_delete DELETE by path only", async () => {
    const m = await run(d("memory_delete"), { tokenId: 3, itemId: 12 });
    expect(m.method).toBe("delete");
    expect(m.path).toBe("/api/manage/workers/3/memory/items/12");
    expect(m.opts.body).toBeUndefined();

    const s = await run(d("schedule_delete"), { tokenId: 3, scheduleId: 5 });
    expect(s.method).toBe("delete");
    expect(s.path).toBe("/api/manage/workers/3/schedules/5");
    expect(s.opts.body).toBeUndefined();
  });

  it("schedules_list GETs the schedule list with an empty query", async () => {
    const c = await run(d("schedules_list"), { tokenId: 3 });
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/manage/workers/3/schedules");
    expect(c.opts.params).toEqual({});
  });

  it("schedule_create posts the schedule body without tokenId", async () => {
    const c = await run(d("schedule_create"), {
      tokenId: 3, scheduleType: "DailyAtTime", timeOfDayMinutes: 540, isEnabled: true,
    });
    expect(c.method).toBe("post");
    expect(c.path).toBe("/api/manage/workers/3/schedules");
    expect(c.opts.body).toEqual({
      title: undefined,
      scheduleType: "DailyAtTime",
      intervalValue: undefined,
      timeOfDayMinutes: 540,
      timeZoneId: undefined,
      anchorUtc: undefined,
      isEnabled: true,
    });
  });

  it("schedule_update PATCHes without tokenId/scheduleId in the body and passes '' to clear the zone", async () => {
    const c = await run(d("schedule_update"), { tokenId: 3, scheduleId: 5, timeZoneId: "", isEnabled: false });
    expect(c.method).toBe("patch");
    expect(c.path).toBe("/api/manage/workers/3/schedules/5");
    const body = c.opts.body as Record<string, unknown>;
    expect(body.timeZoneId).toBe("");
    expect(body.isEnabled).toBe(false);
    expect(body).not.toHaveProperty("tokenId");
    expect(body).not.toHaveProperty("scheduleId");
    // The exact JSON that reaches the wire — nothing beyond the two edited fields.
    expect(wireBody(body)).toEqual({ timeZoneId: "", isEnabled: false });
  });

  it("delivery_list / delivery_channels GET their routes with an empty query", async () => {
    const list = await run(d("delivery_list"), { tokenId: 3 });
    expect(list.method).toBe("get");
    expect(list.path).toBe("/api/manage/workers/3/deliveries");
    expect(list.opts.params).toEqual({});

    const channels = await run(d("delivery_channels"), { tokenId: 3 });
    expect(channels.method).toBe("get");
    expect(channels.path).toBe("/api/manage/workers/3/deliveries/channels");
    expect(channels.opts.params).toEqual({});
  });

  it("delivery_create POSTs the destination without tokenId, target nested verbatim", async () => {
    const c = await run(d("delivery_create"), {
      tokenId: 3,
      channel: "slack",
      condition: "failureOnly",
      contentMode: "summary",
      target: { channelId: "C0123", workspaceId: "T0456" },
      isEnabled: true,
    });
    expect(c.method).toBe("post");
    expect(c.path).toBe("/api/manage/workers/3/deliveries");
    const body = c.opts.body as Record<string, unknown>;
    expect(body).not.toHaveProperty("tokenId");
    expect(wireBody(body)).toEqual({
      channel: "slack",
      condition: "failureOnly",
      contentMode: "summary",
      target: { channelId: "C0123", workspaceId: "T0456" },
      isEnabled: true,
    });
  });

  it("delivery_update PATCHes by id and carries NO channel — the channel is immutable", async () => {
    const c = await run(d("delivery_update"), { tokenId: 3, deliveryId: 9, isEnabled: false });
    expect(c.method).toBe("patch");
    expect(c.path).toBe("/api/manage/workers/3/deliveries/9");
    const body = c.opts.body as Record<string, unknown>;
    expect(body).not.toHaveProperty("channel");
    expect(body).not.toHaveProperty("tokenId");
    expect(body).not.toHaveProperty("deliveryId");
    expect(wireBody(body)).toEqual({ isEnabled: false });
    // No channel parameter exists to send in the first place.
    expect(d("delivery_update").schema).not.toHaveProperty("channel");
  });

  it("delivery_delete DELETEs by path only", async () => {
    const c = await run(d("delivery_delete"), { tokenId: 3, deliveryId: 9 });
    expect(c.method).toBe("delete");
    expect(c.path).toBe("/api/manage/workers/3/deliveries/9");
    expect(c.opts.body).toBeUndefined();
  });

  it("the instruction-history trio addresses versions by number; restore POSTs an empty body", async () => {
    const list = await run(d("instruction_versions"), { tokenId: 3 });
    expect(list.method).toBe("get");
    expect(list.path).toBe("/api/manage/workers/3/instruction/versions");
    expect(list.opts.params).toEqual({});

    const one = await run(d("instruction_version_get"), { tokenId: 3, versionNumber: 4 });
    expect(one.method).toBe("get");
    expect(one.path).toBe("/api/manage/workers/3/instruction/versions/4");
    expect(one.opts.params).toEqual({});

    const restored = await run(d("instruction_restore"), { tokenId: 3, versionNumber: 4 });
    expect(restored.method).toBe("post");
    expect(restored.path).toBe("/api/manage/workers/3/instruction/versions/4/restore");
    expect(restored.opts.body).toEqual({});
  });

  it("instruction_get GETs by path; instruction_set PUTs the lean body without tokenId", async () => {
    const g = await run(d("instruction_get"), { tokenId: 3 });
    expect(g.method).toBe("get");
    expect(g.path).toBe("/api/manage/workers/3/instruction");
    expect(g.opts.params).toEqual({});

    const p = await run(d("instruction_set"), {
      tokenId: 3, content: "Do the weekly digest.", memoryProfile: "contextual",
    });
    expect(p.method).toBe("put");
    expect(p.path).toBe("/api/manage/workers/3/instruction");
    const body = p.opts.body as Record<string, unknown>;
    expect(body.content).toBe("Do the weekly digest.");
    expect(body.memoryProfile).toBe("contextual");
    expect(body).not.toHaveProperty("tokenId");
    expect(wireBody(body)).toEqual({ content: "Do the weekly digest.", memoryProfile: "contextual" });
  });

  it("worker_set_enabled POSTs {enabled} only", async () => {
    const c = await run(d("worker_set_enabled"), { tokenId: 3, enabled: false });
    expect(c.method).toBe("post");
    expect(c.path).toBe("/api/manage/workers/3/enabled");
    expect(c.opts.body).toEqual({ enabled: false });
  });

  it("kit_install_preview GETs the kits route with the slug stripped from the query", async () => {
    const c = await run(d("kit_install_preview"), { slug: "inbox-triage", operatorId: OPERATOR_ID });
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/manage/kits/inbox-triage/install-preview");
    expect(c.opts.params).toEqual({ operatorId: OPERATOR_ID });
    expect(c.opts.params).not.toHaveProperty("slug");
  });

  it("kit_install POSTs the install form without the slug in the body", async () => {
    const c = await run(d("kit_install"), {
      slug: "inbox-triage",
      title: "My Triage Worker",
      categoryChoices: [{ categoryCode: "email", memberCode: "gmail", resourceId: RESOURCE_ID }],
      inputs: { "customer-name": "Acme" },
      memoryAnswers: { tone: "formal" },
      decisionAnswers: { "urgent-label": "Needs Reply Today" },
    });
    expect(c.method).toBe("post");
    expect(c.path).toBe("/api/manage/kits/inbox-triage/install");
    const body = c.opts.body as Record<string, unknown>;
    expect(body.title).toBe("My Triage Worker");
    expect(body.categoryChoices).toEqual([
      { categoryCode: "email", memberCode: "gmail", resourceId: RESOURCE_ID },
    ]);
    expect(body.inputs).toEqual({ "customer-name": "Acme" });
    expect(body.memoryAnswers).toEqual({ tone: "formal" });
    expect(body).not.toHaveProperty("slug");
    expect(wireBody(body)).toEqual({
      title: "My Triage Worker",
      categoryChoices: [{ categoryCode: "email", memberCode: "gmail", resourceId: RESOURCE_ID }],
      inputs: { "customer-name": "Acme" },
      memoryAnswers: { tone: "formal" },
      decisionAnswers: { "urgent-label": "Needs Reply Today" },
    });
  });

  it("kit_install preserves explicit GitHub account and repository selections", async () => {
    for (const accounts of [[], [{ connectionId: 7, repositoryMode: "selected", repositoryIds: [101, 102] }]]) {
      const githubSelection = { accounts };
      const c = await run(d("kit_install"), { slug: "github-triage", githubSelection });
      expect(c.opts.body).toMatchObject({ githubSelection });
    }
  });

  it("worker slots use explicit install bindings and the workers authoring guide", async () => {
    const workerBindings = { research: "11111111-1111-4111-8111-111111111111" };
    const c = await run(d("kit_install"), { slug: "coordinator", workerBindings });
    expect(c.opts.body).toMatchObject({ workerBindings });
    expect(z.object(d("kit_install").schema).safeParse({ slug: "coordinator", workerBindings: { research: "raw-key" } }).success).toBe(false);
    expect(z.object(d("kit_install").schema).safeParse({ slug: "coordinator", workerBindings: { Research: "11111111-1111-4111-8111-111111111111" } }).success).toBe(false);
    const guide = await run(d("kit_authoring_guide"), { section: "workers" });
    expect(guide.opts.params).toEqual({ section: "workers" });
  });

  it("run_get asks for metadata only when the caller sets includeContent", async () => {
    const metadata = await run(d("run_get"), { runId: RUN_ID, includeContent: false });
    expect(metadata.method).toBe("get");
    expect(metadata.path).toBe(`/api/manage/workers/runs/${RUN_ID}`);
    expect(metadata.opts.params).toEqual({ includeContent: false });
    const content = await run(d("run_get"), { runId: RUN_ID, includeContent: true });
    expect(content.opts.params).toEqual({ includeContent: true });
  });

  it.each([
    { problem: "no repositories in selected mode", accounts: [{ connectionId: 7, repositoryMode: "selected", repositoryIds: [] }] },
    { problem: "a repository list in all mode", accounts: [{ connectionId: 7, repositoryMode: "all", repositoryIds: [101] }] },
    { problem: "a repeated repository", accounts: [{ connectionId: 7, repositoryMode: "selected", repositoryIds: [101, 101] }] },
    { problem: "a repeated account", accounts: [7, 7].map((connectionId) => ({ connectionId, repositoryMode: "all", repositoryIds: [] })) },
  ])("kit_install rejects a GitHub selection with $problem", ({ accounts }) => {
    const schema = z.object(d("kit_install").schema);
    expect(schema.safeParse({ slug: "github-triage", githubSelection: { accounts } }).success).toBe(false);
  });

  it("worker_clone_preview and worker_clone POST the same body to /clone/preview and /clone", async () => {
    const params = {
      tokenId: 7,
      title: "Triage — EMEA",
      includeInstruction: true,
      includeMemory: true,
      includeSchedules: true,
      includeDeliveries: false,
      includeDeployment: true,
      resourceId: RESOURCE_ID,
    };

    const preview = await run(d("worker_clone_preview"), params);
    expect(preview.method).toBe("post");
    expect(preview.path).toBe("/api/manage/workers/7/clone/preview");

    const clone = await run(d("worker_clone"), params);
    expect(clone.method).toBe("post");
    expect(clone.path).toBe("/api/manage/workers/7/clone");

    // One body shape serves both, and tokenId never leaves the path.
    const expected = {
      title: "Triage — EMEA",
      includeInstruction: true,
      includeMemory: true,
      includeSchedules: true,
      includeDeliveries: false,
      includeDeployment: true,
      resourceId: RESOURCE_ID,
    };
    expect(wireBody(preview.opts.body)).toEqual(expected);
    expect(wireBody(clone.opts.body)).toEqual(expected);
    expect(clone.opts.body).not.toHaveProperty("tokenId");
  });

  it("worker_clone_bulk nests the entries under workers[] and sends nothing else", async () => {
    const c = await run(d("worker_clone_bulk"), {
      tokenId: 7,
      workers: [
        { title: "Triage — EMEA", includeSchedules: false },
        { title: "Triage — APAC" },
      ],
    });
    expect(c.method).toBe("post");
    expect(c.path).toBe("/api/manage/workers/7/clone/bulk");
    expect(wireBody(c.opts.body)).toEqual({
      workers: [
        { title: "Triage — EMEA", includeSchedules: false },
        { title: "Triage — APAC" },
      ],
    });
    expect(c.opts.body).not.toHaveProperty("tokenId");
  });

  it("budget_get GETs with an empty query; budget_set PATCHes only the fields sent", async () => {
    const g = await run(d("budget_get"), { tokenId: 7 });
    expect(g.method).toBe("get");
    expect(g.path).toBe("/api/manage/workers/7/budget");
    expect(g.opts.params).toEqual({});

    const s = await run(d("budget_set"), { tokenId: 7, maxRunsPerDay: 25 });
    expect(s.method).toBe("patch");
    expect(s.path).toBe("/api/manage/workers/7/budget");
    const body = s.opts.body as Record<string, unknown>;
    expect(body).not.toHaveProperty("tokenId");
    // Omitted = unchanged: the untouched ceilings must not reach the wire at all.
    expect(wireBody(body)).toEqual({ maxRunsPerDay: 25 });
  });

  it("fleet_budget_get/set are account-wide: no worker id, and the clear flags survive", async () => {
    const g = await run(d("fleet_budget_get"), {});
    expect(g.method).toBe("get");
    expect(g.path).toBe("/api/manage/workers/fleet/budget");
    expect(g.opts.params).toEqual({});

    const s = await run(d("fleet_budget_set"), {
      maxUsdPerMonth: 250,
      clearMaxUsdPerDay: true,
      clearMaxUsdPerMonth: false,
    });
    expect(s.method).toBe("patch");
    expect(s.path).toBe("/api/manage/workers/fleet/budget");
    // clearMaxUsdPerDay:true and clearMaxUsdPerMonth:false are both meaningful —
    // false must survive as false, and an absent ceiling must stay absent.
    expect(wireBody(s.opts.body)).toEqual({
      maxUsdPerMonth: 250,
      clearMaxUsdPerDay: true,
      clearMaxUsdPerMonth: false,
    });
  });

  it("models_list GETs the catalog and passes kitSlug through as query; deployments_list takes no worker id", async () => {
    const m = await run(d("models_list"), { kitSlug: "inbox-triage" });
    expect(m.method).toBe("get");
    expect(m.path).toBe("/api/manage/workers/models");
    expect(m.opts.params).toEqual({ kitSlug: "inbox-triage" });

    const l = await run(d("deployments_list"), {});
    expect(l.method).toBe("get");
    expect(l.path).toBe("/api/manage/workers/deployments");
    expect(l.opts.params).toEqual({});
  });

  it("the deployment lane is four verbs on one route: get, post, patch, delete", async () => {
    // One resource path carries the whole lifecycle, so the verb is the only thing
    // separating a read from a deploy from a teardown — pin all four.
    const g = await run(d("deployment_get"), { tokenId: 7 });
    expect(g.method).toBe("get");
    expect(g.path).toBe("/api/manage/workers/7/deployment");
    // tokenId addresses the path; it must not also leak into the query.
    expect(g.opts.params).toEqual({});

    const p = await run(d("worker_deploy"), {
      tokenId: 7,
      modelSlug: "some-model",
      maxUsdPerRun: 0.5,
      thinking: "1024",
    });
    expect(p.method).toBe("post");
    expect(p.path).toBe("/api/manage/workers/7/deployment");
    const deployBody = p.opts.body as Record<string, unknown>;
    expect(deployBody).not.toHaveProperty("tokenId");
    // Everything is optional: an unsent ceiling must stay off the wire so the
    // platform default applies rather than a null overwriting it.
    expect(wireBody(deployBody)).toEqual({
      modelSlug: "some-model",
      maxUsdPerRun: 0.5,
      thinking: "1024",
    });

    const u = await run(d("deployment_update"), { tokenId: 7, action: "pause" });
    expect(u.method).toBe("patch");
    expect(u.path).toBe("/api/manage/workers/7/deployment");
    // Omitted = unchanged: pausing must not restate (and so reset) the model or ceilings.
    expect(wireBody(u.opts.body)).toEqual({ action: "pause" });

    const x = await run(d("worker_undeploy"), { tokenId: 7 });
    expect(x.method).toBe("delete");
    expect(x.path).toBe("/api/manage/workers/7/deployment");
    expect(x.opts.body).toBeUndefined();
  });

  it("kit slug schemas refuse dot segments and anything off the slug alphabet", () => {
    // encodeURIComponent leaves dots intact and the URL parser collapses "."/".."
    // segments before the request leaves the process — the schema is the guard.
    for (const name of ["kit_install_preview", "kit_install"]) {
      const slugSchema = d(name).schema.slug as { safeParse(v: unknown): { success: boolean } };
      for (const bad of ["..", ".", "a..b", "Inbox Triage", "UPPER", "-leading", ""]) {
        expect(slugSchema.safeParse(bad).success, `${name} should refuse "${bad}"`).toBe(false);
      }
      expect(slugSchema.safeParse("inbox-triage").success, name).toBe(true);
    }
  });

  it("forwards the caller's token on every manager call", async () => {
    // Strict descriptors are validated before the request, so these need complete inputs.
    const strictInputs: Record<string, Record<string, unknown>> = {
      worker_file_get: { tokenId: 1, fileId: RUN_ID },
      worker_file_delete: { tokenId: 1, fileId: RUN_ID },
      worker_file_storage_set: { tokenId: 1, ownership: "platform" },
      knowledge_get: { id: RUN_ID },
      knowledge_timeline_status: { id: RUN_ID, status: "done" },
      knowledge_timeline_enable: { expectedVersion: 0, enabled: true },
      knowledge_configuration_set: { expectedVersion: 0, enabled: true, allWorkers: true },
      api_app_get: { appId: RUN_ID },
      api_app_create: { name: "Test", definition: { schemaVersion: 1, origin: "https://api.example.com", operations: [{}] } },
      api_app_update: { appId: RUN_ID, revision: RUN_ID, name: "Test", enabled: false, definition: { schemaVersion: 1, origin: "https://api.example.com", operations: [{}] } },
      api_app_validate: { definition: { schemaVersion: 1, origin: "https://api.example.com", operations: [{}] } },
      api_app_preview: { definition: { schemaVersion: 1, origin: "https://api.example.com", operations: [{}] }, operation: "lookup", arguments: {} },
      api_app_publish: { appId: RUN_ID, revision: RUN_ID },
      api_app_version_get: { appId: RUN_ID, versionId: RUN_ID },
      api_app_version_revoke: { appId: RUN_ID, versionId: RUN_ID },
      action_worker_create: { requestId: "action-1", name: "Slack", slackConnectionId: 1 },
      worker_tool_call: { tokenId: 1, toolName: "slack_send_dm", arguments: { userId: "U123", text: "hello" }, idempotencyKey: "send-1" },
      worker_tool_invocation: { tokenId: 1, invocationId: RUN_ID },
      run_bulk: { workers: [{ tokenId: 1 }] },
      worker_decision_set: { tokenId: 1, decisionSpec: null, updatedAt: null },
      decision_worker_create: {
        requestId: "forwarding", name: "Test", source: { recipe: "email-previews" },
        questions: [{ key: "urgent", type: "noul", instructions: "Is this urgent?" }], confidenceFloor: 0.7,
      },
    };
    for (const descriptor of manageDescriptors) {
      // Minimal params satisfying each path builder.
      const params: Record<string, unknown> = {
        tokenId: 1, runId: RUN_ID, itemId: 1, scheduleId: 1, kind: "rule",
        text: "x", slug: "a", content: "x", enabled: true, score: 1,
        deliveryId: 1, versionNumber: 1, channel: "slack", target: { channelId: "C1" },
        answer: "x", title: "x", workers: [{ title: "x" }], kitRef: "my-kit",
      };
      const input = strictInputs[descriptor.name]
        ?? (descriptor.strictInput ? Object.fromEntries(Object.entries(params).filter(([key]) => key in descriptor.schema)) : params);
      const c = await run(descriptor, input, "pe_mgr_token_pin");
      expect(c.opts.token, descriptor.name).toBe("pe_mgr_token_pin");
    }
  });
});

describe("timeline wire contract", () => {
  it("sends filters in a read body and separates item status from account opt-in", async () => {
    const filters = { fromUtc: "2026-11-05T12:00:00-06:00", status: [], kinds: ["ask"], workerIds: [RUN_ID], cursor: "opaque", limit: 10 };
    const read = await run(d("knowledge_timeline"), filters);
    expect(read.method).toBe("post");
    expect(read.path).toBe("/api/manage/knowledge/timeline");
    expect(wireBody(read.opts.body)).toEqual(filters);
    const status = await run(d("knowledge_timeline_status"), { id: RUN_ID, status: "done" });
    expect(status.path).toBe(`/api/manage/knowledge/timeline/${RUN_ID}/status`);
    expect(wireBody(status.opts.body)).toEqual({ status: "done" });
    const setting = await run(d("knowledge_timeline_enable"), { enabled: false, expectedVersion: 3 });
    expect(setting.path).toBe("/api/manage/knowledge/timeline/settings");
    expect(wireBody(setting.opts.body)).toEqual({ enabled: false, expectedVersion: 3 });
  });

  it("rejects malformed filters and reader status changes before dispatch", async () => {
    const { client, calls } = recordingClient();
    for (const params of [
      { status: ["completed"] },
      { workerIds: ["not-a-uuid"] },
      { fromUtc: "2026-11-05" },
      { observedSinceUtc: "not-a-date" },
    ]) {
      await expect(executeTool(client, d("knowledge_timeline"), params)).rejects.toBeInstanceOf(z.ZodError);
    }
    for (const params of [
      { id: "not-a-uuid", status: "done" },
      { id: RUN_ID, status: "passed" }, // Computed by the service, not a reader decision.
    ]) {
      await expect(executeTool(client, d("knowledge_timeline_status"), params)).rejects.toBeInstanceOf(z.ZodError);
    }
    expect(calls).toEqual([]);
  });

  it("requires explicit opt-in and a valid configuration version before dispatch", async () => {
    const { client, calls } = recordingClient();
    for (const params of [
      { expectedVersion: 0 },
      { enabled: true },
      { enabled: "true", expectedVersion: 0 },
      { enabled: true, expectedVersion: -1 },
      { enabled: true, expectedVersion: 0.5 },
    ]) {
      await expect(executeTool(client, d("knowledge_timeline_enable"), params)).rejects.toBeInstanceOf(z.ZodError);
    }
    expect(calls).toEqual([]);
  });

  it("refuses unsupported execution controls instead of silently issuing requests", async () => {
    const { client, calls } = recordingClient();
    const inputs: Record<string, Record<string, unknown>> = {
      knowledge_timeline: {},
      knowledge_timeline_status: { id: RUN_ID, status: "done" },
      knowledge_timeline_enable: { enabled: true, expectedVersion: 0 },
    };
    for (const [name, params] of Object.entries(inputs)) {
      await expect(executeTool(client, d(name), { ...params, preview: true })).rejects.toBeInstanceOf(z.ZodError);
    }
    expect(calls).toEqual([]);
  });
});

describe("kit authoring wire contract (the publishKits lane + the permissions read)", () => {
  const body = {
    name: "Standup Digest",
    jobSentence: "Compiles the standup digest.",
    categorySlugs: ["reporting"],
    visibility: "private",
    content: { instructionContent: "You are [worker-name].", appCodes: ["email"] },
  };

  it("preserves personal visibility and both directions of the private audience change", async () => {
    for (const name of ["kit_validate", "kit_publish", "kit_replace"]) {
      const descriptor = d(name);
      const input = z.object(descriptor.schema).parse({ ...body, visibility: "personal", kitRef: "private-helper" });
      const call = await run(descriptor, input);
      expect(wireBody(call.opts.body)).toMatchObject({ visibility: "personal" });
    }
    for (const personal of [true, false]) {
      const call = await run(d("kit_make_private"), { kitRef: "private-helper", personal });
      expect(call.path).toBe("/api/manage/kits/private-helper/make-private");
      expect(wireBody(call.opts.body)).toEqual({ personal });
    }
  });

  it("worker_permissions_get GETs the worker's permissions with an empty query", async () => {
    const c = await run(d("worker_permissions_get"), { tokenId: 42 }, "t");
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/manage/workers/42/permissions");
    expect(c.opts.params).toEqual({});
  });

  it("worker_permissions_set PUTs the app set and only the scalars given, without tokenId", async () => {
    const apps = [{ code: "email", operations: ["view_email"] }, { code: "slack", allowAll: false }];
    const c = await run(d("worker_permissions_set"), { tokenId: 42, apps, timeframePastDays: -1 }, "t");
    expect(c.method).toBe("put");
    expect(c.path).toBe("/api/manage/workers/42/permissions");
    expect(wireBody(c.opts.body)).toEqual({ apps, timeframePastDays: -1 });
  });

  it("preserves explicit attachment-forwarding grants in worker settings and kit authoring", async () => {
    const apps = [
      { code: "email", operations: ["view_email", "forward_attachments"], visibleFields: ["attachments"] },
      { code: "slack", operations: ["read_messages", "read_file", "forward_attachments"], visibleFields: ["files"] },
    ];
    const permissions = await run(d("worker_permissions_set"), { tokenId: 42, apps }, "t");
    expect(wireBody(permissions.opts.body)).toEqual({ apps });
    const authored = { ...body, content: { instructionContent: "Summarize permitted attachments.", apps } };
    for (const name of ["kit_validate", "kit_publish"]) {
      const call = await run(d(name), authored, "t");
      expect(wireBody(call.opts.body)).toEqual(authored);
    }
    const revoked = apps.map(app => ({ ...app, operations: app.operations.filter(op => op !== "forward_attachments") }));
    const update = await run(d("worker_permissions_set"), { tokenId: 42, apps: revoked }, "t");
    expect(wireBody(update.opts.body)).toEqual({ apps: revoked });
  });

  it("worker_bindings_get GETs the grants with search promoted to the query", async () => {
    const plain = await run(d("worker_bindings_get"), { tokenId: 42 }, "t");
    expect(plain.method).toBe("get");
    expect(plain.path).toBe("/api/manage/workers/42/worker-bindings");
    expect(plain.opts.params).toEqual({});
    const searched = await run(d("worker_bindings_get"), { tokenId: 42, search: "brain" }, "t");
    expect(searched.opts.params).toEqual({ search: "brain" });
  });

  it("worker_bindings_set PATCHes the alias map verbatim, null clearing an alias", async () => {
    const workerBindings = { brain: { workerId: RUN_ID }, notes: { workerId: OPERATOR_ID, operations: 1 }, old: null };
    const c = await run(d("worker_bindings_set"), { tokenId: 42, workerBindings }, "t");
    expect(c.method).toBe("patch");
    expect(c.path).toBe("/api/manage/workers/42/worker-bindings");
    expect(wireBody(c.opts.body)).toEqual({ workerBindings });
  });

  it("publisher_get_mine / publisher_set / my_kits_list hit the literal routes beside {slug}", async () => {
    expect((await run(d("publisher_get_mine"), {}, "t")).path).toBe("/api/manage/kits/publisher");
    expect((await run(d("my_kits_list"), {}, "t")).path).toBe("/api/manage/kits/mine");
    const c = await run(d("publisher_set"), { name: "Acme", isListed: false }, "t");
    expect(c.method).toBe("put");
    expect(c.path).toBe("/api/manage/kits/publisher");
    expect(wireBody(c.opts.body)).toEqual({ name: "Acme", isListed: false });
  });

  it("kit_publish POSTs the body verbatim to the kits root", async () => {
    const c = await run(d("kit_publish"), body, "t");
    expect(c.method).toBe("post");
    expect(c.path).toBe("/api/manage/kits");
    expect(wireBody(c.opts.body)).toEqual(body);
  });

  it("kit_validate POSTs the same body, with kitRef promoted to the query and kept out of the body", async () => {
    const fresh = await run(d("kit_validate"), body, "t");
    expect(fresh.path).toBe("/api/manage/kits/validate");
    expect(wireBody(fresh.opts.body)).toEqual(body);

    const replacing = await run(d("kit_validate"), { ...body, kitRef: "my kit" }, "t");
    expect(replacing.method).toBe("post");
    expect(replacing.path).toBe("/api/manage/kits/validate?kitRef=my%20kit");
    expect(wireBody(replacing.opts.body)).toEqual(body);
  });

  it("kit_update PATCHes and kit_replace PUTs the slug route, both without kitRef in the body", async () => {
    const approvalPolicy = { mode: "selected_tools", tools: ["slack_send_dm"], expiresAfterHours: 48 };
    const u = await run(d("kit_update"), { kitRef: "my-kit", name: "Renamed", contactAllowAll: false, approvalPolicy }, "t");
    expect(u.method).toBe("patch");
    expect(u.path).toBe("/api/manage/kits/my-kit");
    expect(wireBody(u.opts.body)).toEqual({ name: "Renamed", contactAllowAll: false, approvalPolicy });

    const r = await run(d("kit_replace"), { kitRef: "my-kit", ...body }, "t");
    expect(r.method).toBe("put");
    expect(r.path).toBe("/api/manage/kits/my-kit");
    expect(wireBody(r.opts.body)).toEqual(body);
  });

  it("the lifecycle POSTs send an empty body and kit_delete sends none", async () => {
    for (const [name, suffix] of [["kit_unpublish", "/unpublish"], ["kit_relist", "/relist"], ["kit_make_private", "/make-private"]]) {
      const c = await run(d(name), { kitRef: "my-kit" }, "t");
      expect(c.method, name).toBe("post");
      expect(c.path, name).toBe(`/api/manage/kits/my-kit${suffix}`);
      expect(wireBody(c.opts.body), name).toEqual({});
    }
    const del = await run(d("kit_delete"), { kitRef: "my-kit" }, "t");
    expect(del.method).toBe("delete");
    expect(del.path).toBe("/api/manage/kits/my-kit");
    expect(del.opts.body).toBeUndefined();

    const scan = await run(d("kit_scan_get"), { kitRef: "my-kit" }, "t");
    expect(scan.path).toBe("/api/manage/kits/my-kit/scan");
    expect(scan.opts.params).toEqual({});
  });
});

describe("connected apps + model keys wire contract (the manageConnections lane)", () => {
  const OPERATOR = "6e6f6f70-0000-4000-8000-00000000000a";

  it("apps_list GETs the apps root, with operatorId as the only query param", async () => {
    const all = await run(d("apps_list"), {}, "t");
    expect(all.method).toBe("get");
    expect(all.path).toBe("/api/manage/apps");
    expect(all.opts.params).toEqual({});
    const one = await run(d("apps_list"), { operatorId: OPERATOR }, "t");
    expect(one.opts.params).toEqual({ operatorId: OPERATOR });
  });

  it("app_connect POSTs the provider route with the credential, label and operator in the body — never the provider", async () => {
    const c = await run(d("app_connect"), { provider: "mcp:apify", credential: { token: "x" }, label: "ops", operatorId: OPERATOR }, "t");
    expect(c.method).toBe("post");
    expect(c.path).toBe("/api/manage/apps/mcp%3Aapify/connect");
    expect(wireBody(c.opts.body)).toEqual({ credential: { token: "x" }, label: "ops", operatorId: OPERATOR });
    const bare = await run(d("app_connect"), { provider: "telegram", credential: { botToken: "1:a" } }, "t");
    expect(wireBody(bare.opts.body)).toEqual({ credential: { botToken: "1:a" } });
  });

  it("app_disconnect DELETEs the connection route, promoting the optional operator to the query", async () => {
    const c = await run(d("app_disconnect"), { provider: "telegram", connectionId: "123 456" }, "t");
    expect(c.method).toBe("delete");
    expect(c.path).toBe("/api/manage/apps/telegram/connections/123%20456");
    expect(c.opts.body).toBeUndefined();
    const scoped = await run(d("app_disconnect"), { provider: "telegram", connectionId: "5", operatorId: OPERATOR }, "t");
    expect(scoped.path).toBe(`/api/manage/apps/telegram/connections/5?operatorId=${OPERATOR}`);
  });

  it("model keys: list GETs with includeRevoked, set PUTs {apiKey, label} to the provider route, delete sends no body", async () => {
    const list = await run(d("model_keys_list"), { includeRevoked: true }, "t");
    expect(list.path).toBe("/api/manage/model-keys");
    expect(list.opts.params).toEqual({ includeRevoked: true });

    const set = await run(d("model_key_set"), { provider: "Anthropic", apiKey: "sk-ant-12345678", label: "prod" }, "t");
    expect(set.method).toBe("put");
    expect(set.path).toBe("/api/manage/model-keys/Anthropic");
    expect(wireBody(set.opts.body)).toEqual({ apiKey: "sk-ant-12345678", label: "prod" });

    const del = await run(d("model_key_delete"), { provider: "google" }, "t");
    expect(del.method).toBe("delete");
    expect(del.path).toBe("/api/manage/model-keys/google");
    expect(del.opts.body).toBeUndefined();
  });
});

describe("custom MCP servers wire contract (the account's own MCP apps, same lane)", () => {
  const GATEWAY = "6e6f6f70-0000-4000-8000-00000000000b";
  const OPERATOR = "6e6f6f70-0000-4000-8000-00000000000a";

  it("mcp_servers_list GETs the root with no query; mcp_server_get GETs the handle", async () => {
    const list = await run(d("mcp_servers_list"), {}, "t");
    expect(list.method).toBe("get");
    expect(list.path).toBe("/api/manage/mcp-servers");
    expect(list.opts.params).toEqual({});

    const one = await run(d("mcp_server_get"), { gatewayId: GATEWAY }, "t");
    expect(one.method).toBe("get");
    expect(one.path).toBe(`/api/manage/mcp-servers/${GATEWAY}`);
    expect(one.opts.params).toEqual({});
  });

  it("mcp_server_create POSTs the root with only what was given (the server defaults the rest) and the credential in the body", async () => {
    const bare = await run(d("mcp_server_create"), { name: "Acme", upstreamUrl: "https://mcp.acme.test/mcp" }, "t");
    expect(bare.method).toBe("post");
    expect(bare.path).toBe("/api/manage/mcp-servers");
    expect(wireBody(bare.opts.body)).toEqual({ name: "Acme", upstreamUrl: "https://mcp.acme.test/mcp" });

    const full = await run(d("mcp_server_create"), {
      name: "Acme", upstreamUrl: "https://mcp.acme.test/mcp", authType: "Bearer", credentialScope: "account",
      credential: { token: "x" }, operatorId: OPERATOR, connectionInstructions: "Settings → API", oauthScopes: "read", callTimeoutSeconds: 30,
    }, "t");
    expect(wireBody(full.opts.body)).toEqual({
      name: "Acme", upstreamUrl: "https://mcp.acme.test/mcp", authType: "Bearer", credentialScope: "account",
      credential: { token: "x" }, operatorId: OPERATOR, connectionInstructions: "Settings → API", oAuthScopes: "read", callTimeoutSeconds: 30,
    });
  });

  it("mcp_server_create's schema pins the auth types and credential scopes the server accepts", () => {
    const schema = z.object(d("mcp_server_create").schema);
    const ok = schema.safeParse({ name: "Acme", upstreamUrl: "https://mcp.acme.test/mcp" });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data).toMatchObject({ authType: "None", credentialScope: "operator" });
    expect(schema.safeParse({ name: "Acme", upstreamUrl: "https://mcp.acme.test/mcp", authType: "Magic" }).success).toBe(false);
    expect(schema.safeParse({ name: "Acme", upstreamUrl: "https://mcp.acme.test/mcp", credentialScope: "team" }).success).toBe(false);
    for (const authType of ["None", "Bearer", "ApiKeyHeader", "ApiKeyQuery", "Basic", "CustomHeaders", "McpOAuth"]) {
      expect(schema.safeParse({ name: "Acme", upstreamUrl: "https://mcp.acme.test/mcp", authType }).success, authType).toBe(true);
    }
  });

  it("mcp_server_discover and mcp_server_set_tools address the handle and carry only their body", async () => {
    const discover = await run(d("mcp_server_discover"), { gatewayId: GATEWAY, operatorId: OPERATOR }, "t");
    expect(discover.method).toBe("post");
    expect(discover.path).toBe(`/api/manage/mcp-servers/${GATEWAY}/discover`);
    expect(wireBody(discover.opts.body)).toEqual({ operatorId: OPERATOR });
    const bareDiscover = await run(d("mcp_server_discover"), { gatewayId: GATEWAY }, "t");
    expect(wireBody(bareDiscover.opts.body)).toEqual({});

    const tools = await run(d("mcp_server_set_tools"), { gatewayId: GATEWAY, enabledToolIds: [12, 34] }, "t");
    expect(tools.method).toBe("put");
    expect(tools.path).toBe(`/api/manage/mcp-servers/${GATEWAY}/tools`);
    expect(wireBody(tools.opts.body)).toEqual({ enabledToolIds: [12, 34] });
  });

  it("mcp_server_delete DELETEs the handle with no body", async () => {
    const del = await run(d("mcp_server_delete"), { gatewayId: GATEWAY }, "t");
    expect(del.method).toBe("delete");
    expect(del.path).toBe(`/api/manage/mcp-servers/${GATEWAY}`);
    expect(del.opts.body).toBeUndefined();
  });
});

describe("anonymous wire contract (mirrors the server directory-tools suite)", () => {
  it("directory_overview GETs the composed overview endpoint once, with an empty query", async () => {
    const c = await run(d("directory_overview"), {});
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/directory/mcp/overview");
    expect(c.opts.params).toEqual({});
  });

  it("kits_search GETs the MCP wrapper list with query renamed to q and nothing else added", async () => {
    const c = await run(d("kits_search"), { query: "invoice", app: "email", page: 2, pageSize: 20 });
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/directory/mcp/kits");
    expect(c.opts.params).toEqual({ q: "invoice", app: "email", page: 2, pageSize: 20 });
    expect(c.opts.params).not.toHaveProperty("query");
  });

  it("kit_get builds the slug path, URL-encoding it, and forwards includeResourceBodies only", async () => {
    const c = await run(d("kit_get"), { slug: "a b", includeResourceBodies: true });
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/directory/mcp/kits/a%20b");
    expect(c.opts.params).toEqual({ includeResourceBodies: true });
  });

  it("publisher_get builds the publisher path and keeps slug out of the query", async () => {
    const c = await run(d("publisher_get"), { slug: "porteden", sort: "new", page: 1, pageSize: 20 });
    expect(c.method).toBe("get");
    expect(c.path).toBe("/api/directory/mcp/publishers/porteden");
    expect(c.opts.params).toEqual({ sort: "new", page: 1, pageSize: 20 });
  });

  it("kit_authoring_guide and kit_vocabulary GET the authoring routes with their one query param", async () => {
    const guide = await run(d("kit_authoring_guide"), { section: "schema" });
    expect(guide.method).toBe("get");
    expect(guide.path).toBe("/api/directory/mcp/authoring/guide");
    expect(guide.opts.params).toEqual({ section: "schema" });

    const state = await run(d("kit_authoring_guide"), { section: "state" });
    expect(state.path).toBe("/api/directory/mcp/authoring/guide");
    expect(state.opts.params).toEqual({ section: "state" });

    const all = await run(d("kit_vocabulary"), {});
    expect(all.path).toBe("/api/directory/mcp/authoring/vocabulary");
    expect(all.opts.params).toEqual({});
    const one = await run(d("kit_vocabulary"), { app: "email" });
    expect(one.opts.params).toEqual({ app: "email" });

    const tools = await run(d("kit_app_tools"), {});
    expect(tools.method).toBe("get");
    expect(tools.path).toBe("/api/directory/mcp/authoring/tools");
    expect(tools.opts.params).toEqual({});
    expect((await run(d("kit_app_tools"), { app: "slack" })).opts.params).toEqual({ app: "slack" });
  });

  it("workerkit_about GETs the about route, first in the registry, with its one query param", async () => {
    expect(directoryDescriptors[0].name).toBe("workerkit_about");

    const index = await run(d("workerkit_about"), {});
    expect(index.method).toBe("get");
    expect(index.path).toBe("/api/directory/mcp/about");
    expect(index.opts.params).toEqual({});
    expect((await run(d("workerkit_about"), { section: "why" })).opts.params).toEqual({ section: "why" });
  });

  it("passes no token through executeTool when none is given", async () => {
    for (const descriptor of directoryDescriptors) {
      const c = await run(descriptor, { slug: "a" });
      expect(c.opts.token, descriptor.name).toBeUndefined();
    }
  });
  it("drops a manager credential supplied to any public discovery descriptor", async () => {
    for (const descriptor of directoryDescriptors) {
      const c = await run(descriptor, { slug: "a" }, "pe_mgr_must_not_leak");
      expect(c.opts.token, descriptor.name).toBeUndefined();
    }
  });
});

describe("pure presentation transforms (mapData / footer)", () => {
  it("kit_get mapData injects the SINGULAR /kit/ pageUrl and footer counts omitted bodies", () => {
    const descriptor = d("kit_get");
    const mapped = descriptor.mapData!(
      {
        slug: "inbox-triage",
        skillResources: [
          { key: "a", kind: "reference", name: "A", description: "d", contentLength: 120 },
          { key: "b", kind: "script", name: "B", description: "d", contentLength: 80 },
        ],
      },
      { slug: "inbox-triage", includeResourceBodies: false }
    ) as Record<string, unknown>;
    expect(mapped.pageUrl).toBe("https://workerkit.ai/kit/inbox-triage");
    expect(
      descriptor.footer!(mapped, { slug: "inbox-triage", includeResourceBodies: false })
    ).toBe("2 skillResources bodies omitted — call again with includeResourceBodies: true to read them");
    // Bodies requested and served — silent.
    const served = descriptor.mapData!(
      { slug: "s", skillResources: [{ key: "a", contentLength: 5, content: "hello" }] },
      { slug: "s", includeResourceBodies: true }
    ) as Record<string, unknown>;
    expect(descriptor.footer!(served, { slug: "s", includeResourceBodies: true })).toBeUndefined();
  });

  it("kits_search footer paginates and hints on empty; mapData refuses unexpected shapes", () => {
    const descriptor = d("kits_search");
    const truncated = { items: [{}], totalCount: 45, page: 1, pageSize: 20 };
    expect(descriptor.mapData!(truncated, {})).toBe(truncated);
    expect(descriptor.footer!(truncated, {})).toBe(
      "Showing page 1 of 3 (45 kits total) — call again with page: 2 for more"
    );
    const empty = { items: [], totalCount: 0, page: 1, pageSize: 20 };
    expect(descriptor.footer!(empty, {})).toContain("No kits matched.");
    const lastPage = { items: [{}], totalCount: 45, page: 3, pageSize: 20 };
    expect(descriptor.footer!(lastPage, {})).toBeUndefined();
    expect(descriptor.mapData!(null, {})).toBeUndefined();
    expect(descriptor.mapData!({ not: "a list" }, {})).toBeUndefined();
  });

  it("publisher_get mapData injects the /publishers/ pageUrl and footer uses the publisher-shaped empty hint", () => {
    const descriptor = d("publisher_get");
    const mapped = descriptor.mapData!(
      {
        publisher: { slug: "porteden", name: "PortEden", kitCount: 3 },
        kits: { items: [], totalCount: 0, page: 1, pageSize: 20 },
      },
      { slug: "porteden" }
    ) as Record<string, unknown>;
    expect(mapped.pageUrl).toBe("https://workerkit.ai/publishers/porteden");
    const footer = descriptor.footer!(mapped, { slug: "porteden" });
    expect(footer).toContain("currently lists no kits");
    expect(footer).not.toContain("No kits matched.");
  });
});


describe("classifier and agent contracts", () => {
  it("replaces the classifier with explicit answers and revision in one scoped PUT", async () => {
    const descriptor = d("worker_decision_set");
    const schema = z.object(descriptor.schema).strict();
    const params = schema.parse({ tokenId: 12, decisionSpec: { schemaVersion: 3, agentAction: { maxItems: 5 } },
      answers: {}, updatedAt: "2026-09-22T14:00:00.123456Z" });
    const call = await run(descriptor, params, "manager");
    expect(call.method).toBe("put");
    expect(call.path).toBe("/api/manage/workers/12/decision");
    expect(call.opts.body).toEqual({ decisionSpec: params.decisionSpec, answers: {}, updatedAt: params.updatedAt });
    expect(call.opts.token).toBe("manager");
    expect(descriptor.strictInput).toBe(true);
    expect(() => schema.parse({ ...params, grants: ["email_send"] })).toThrow();
    expect(() => schema.parse({ tokenId: 12, decisionSpec: null })).toThrow();
    const removal = await run(descriptor, { tokenId: 12, decisionSpec: null, updatedAt: params.updatedAt });
    expect(removal.opts.body).toEqual({ decisionSpec: null, answers: undefined, updatedAt: params.updatedAt });
  });

  it("forwards classification overrides and language instructions together", async () => {
    const descriptor = d("worker_run");
    const params = z.object(descriptor.schema).parse({ tokenId: 12, sourceArgs: { query: "unread" },
      answers: { category: "support" }, maxItems: 20, prompt: "Draft replies", modelSlug: "chosen-model", waitSeconds: 55 });
    const call = await run(descriptor, params);
    expect(call.opts.body).toEqual({ sourceArgs: params.sourceArgs, answers: params.answers, maxItems: 20,
      prompt: "Draft replies", modelSlug: "chosen-model", waitSeconds: 55 });
    expect(call.opts).toMatchObject({ timeoutMs: 60000 });
    expect(descriptor.annotations.openWorldHint).toBe(true);
  });

  it("accepts hybrid directory filtering and preserves both instruction sections", async () => {
    expect(z.object(d("kits_search").schema).parse({ modelType: "hybrid" })).toMatchObject({ modelType: "hybrid" });
    expect(d("instruction_get").description).toContain("{modelType, instruction, decision}");
  });
});
