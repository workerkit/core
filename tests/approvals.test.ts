import { describe, expect, it } from "vitest";
import { byName, executeTool, type PortEdenClient } from "../src/index.js";

describe("approval read adapters", () => {
  const id = "7e9bccad-a3fb-4572-9090-e64d968e99f7";
  it.each([
    ["approvals_list", { status: "attention", workerId: id, runId: id, limit: 20 }, "/api/manage/approvals", { status: "attention", workerId: id, runId: id, limit: 20 }],
    ["approval_get", { id }, `/api/manage/approvals/${id}`, {}],
    ["worker_approvals_get", { tokenId: 17 }, "/api/manage/workers/17/approvals", {}],
  ] as const)("%s sends only a read to the scoped route", async (name, input, path, params) => {
    const calls: unknown[] = [];
    const client = { get: async (...args: unknown[]) => { calls.push(args); return { status: 200, data: {}, quota: {} }; } } as unknown as PortEdenClient;
    const tool = byName(name)!;
    await executeTool(client, tool, input);
    expect(calls).toEqual([[path, expect.objectContaining({ params })]]);
    expect(tool.annotations?.readOnlyHint).toBe(true);
  });
  it("exposes no fleet decision adapter", () => {
    for (const name of ["approval_approve", "approval_decline", "approval_cancel", "approval_revise", "worker_approvals_set"])
      expect(byName(name)).toBeUndefined();
  });
});
