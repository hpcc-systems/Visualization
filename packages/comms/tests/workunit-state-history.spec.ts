import { describe, expect, it } from "vitest";

import { extractStateHistory, Workunit, WorkunitsService, WsWorkunits } from "@hpcc-js/comms";
import { ESP_URL } from "./testLib.ts";
import { blockedRunningGlobalScope } from "./fixtures/workunitStateHistory.ts";

//  Capability probe: only servers that record workunit state history list the "WhenState*" statistics.
//  A failed request (e.g. server unreachable) is deliberately NOT treated as "unsupported", so it fails loudly.
const meta = await new WorkunitsService({ baseUrl: ESP_URL }).WUDetailsMeta({});
const serverRecordsStateHistory = !!meta.Properties?.Property?.some(p => p.Name === "WhenStateRunning");

const prop = (Name: string, RawValue: string, Measure = "ts") => ({ Name, RawValue, Measure }) as WsWorkunits.Property;
const globalScope = (...Property: WsWorkunits.Property[]) => ({ ScopeName: "", ScopeType: "global", Properties: { Property } }) as WsWorkunits.Scope;

describe("extractStateHistory", () => {
    it("extracts a real response with repeated Blocked/Running cycles", () => {
        const history = extractStateHistory([blockedRunningGlobalScope]);

        expect(history.map(h => h.state)).toEqual([
            "Submitted", "Compiling", "Compiled", "Submitted", "Running",
            "Blocked", "Running", "Blocked", "Running", "Blocked", "Running", "Completed"
        ]);
        expect(history[0].whenUs).toBe(1797365653826041);
        expect(history[11].whenUs).toBe(1797365657779174);
        expect(history[0].when.toISOString()).toBe("2026-12-15T20:14:13.826Z");
        for (let i = 1; i < history.length; ++i) {
            expect(history[i].whenUs).toBeGreaterThanOrEqual(history[i - 1].whenUs);
        }
    });

    it("orders by time, keeps server order for ties and ignores other scopes and unusable entries", () => {
        const history = extractStateHistory([
            globalScope(
                prop("WhenStateRunning", "12"),
                prop("WhenStateBlocked", "10"),
                prop("WhenStateSubmitted", "10"),
                prop("WhenStateCompleted", ""),
                prop("WhenStateAborted", "10", "ns"),
                { Name: "WhenStateFailed" } as WsWorkunits.Property
            ),
            { ScopeName: "w1", Properties: { Property: [prop("WhenStateRunning", "1")] } } as WsWorkunits.Scope
        ]);

        expect(history.map(h => h.state)).toEqual(["Blocked", "Submitted", "Running"]);
        expect(extractStateHistory([])).toEqual([]);
    });
});

//  TODO: Remove the skipIf (and the probe above) once the platform version pinned in .github/workflows/ci.yml
//  natively supports workunit state history.  Until then this suite is skipped on servers that lack it.
describe.skipIf(!serverRecordsStateHistory)("Workunit state history (live)", () => {
    const requests: string[] = [];
    const wuDetailsCalls = () => requests.filter(action => action.includes("WUDetails") && !action.includes("WUDetailsMeta")).length;
    const wuDetailsMetaCalls = () => requests.filter(action => action.includes("WUDetailsMeta")).length;

    it("records the lifecycle of a real workunit and exposes it with a single request", async () => {
        const wu = await Workunit.submit({
            baseUrl: ESP_URL,
            hookSend: (options, action, request, responseType, defaultSend, header) => {
                requests.push(action);
                return defaultSend(options, action, request, responseType, header);
            }
        }, "hthor", "OUTPUT('state history');");
        try {
            await wu.watchUntilComplete();

            requests.length = 0;
            const history = await wu.fetchStateHistory();
            expect(wuDetailsCalls()).toBe(1);
            expect(history[0].state).toBe("Submitted");
            expect(history[history.length - 1].state).toBe("Completed");
            expect(history.map(h => h.state)).toContain("Running");
            for (let i = 1; i < history.length; ++i) {
                expect(history[i].whenUs).toBeGreaterThanOrEqual(history[i - 1].whenUs);
            }

            requests.length = 0;
            const normalized = await wu.fetchDetailsNormalized({
                ScopeFilter: { MaxDepth: 1, ScopeTypes: ["all"] },
                PropertiesToReturn: { AllScopes: true, AllStatistics: true },
                ScopeOptions: { IncludeId: true, IncludeScope: true, IncludeScopeType: true, IncludeMatchedScopesInResults: true },
                PropertyOptions: { IncludeName: true, IncludeRawValue: true, IncludeFormatted: true, IncludeMeasure: true }
            });
            expect(wuDetailsCalls()).toBe(1);
            expect(wuDetailsMetaCalls()).toBe(1);
            expect(normalized.stateHistory).toEqual(history);
        } finally {
            await wu.delete();
        }
    });
});
