import type { WsWorkunits } from "@hpcc-js/comms";

/**
 * Global scope of a real WUDetails response (ver_=2.11) from a platform build that records workunit state history.
 * The workunit compiled, ran and made three blocking STD.File.Copy calls, giving three Blocked/Running cycles.
 * Requested the same way as the ECL Watch metrics page (ScopeTypes "all", AllStatistics, raw values).
 */
export const blockedRunningGlobalScope: WsWorkunits.Scope = {
    ScopeName: "",
    Id: "",
    ScopeType: "global",
    Properties: {
        Property: [
            { Name: "WhenCreated", RawValue: "1797365653823826", Formatted: "2026-12-15T20:14:13.823Z", Measure: "ts" },
            { Name: "WhenStateSubmitted", RawValue: "1797365653826041", Formatted: "2026-12-15T20:14:13.826Z", Measure: "ts" },
            { Name: "WhenStateCompiling", RawValue: "1797365653836999", Formatted: "2026-12-15T20:14:13.836Z", Measure: "ts" },
            { Name: "WhenCompiled", RawValue: "1797365653839515", Formatted: "2026-12-15T20:14:13.839Z", Measure: "ts" },
            { Name: "WhenStateCompiled", RawValue: "1797365654469599", Formatted: "2026-12-15T20:14:14.469Z", Measure: "ts" },
            { Name: "WhenStateSubmitted", RawValue: "1797365654479730", Formatted: "2026-12-15T20:14:14.479Z", Measure: "ts" },
            { Name: "WhenQueued", RawValue: "1797365654484157", Formatted: "2026-12-15T20:14:14.484Z", Measure: "ts" },
            { Name: "WhenDequeued", RawValue: "1797365654491702", Formatted: "2026-12-15T20:14:14.491Z", Measure: "ts" },
            { Name: "WhenStateRunning", RawValue: "1797365654605498", Formatted: "2026-12-15T20:14:14.605Z", Measure: "ts" },
            { Name: "WhenStarted", RawValue: "1797365654605856", Formatted: "2026-12-15T20:14:14.605Z", Measure: "ts" },
            { Name: "WhenStateBlocked", RawValue: "1797365654681446", Formatted: "2026-12-15T20:14:14.681Z", Measure: "ts" },
            { Name: "CostFileAccess", RawValue: "12", Formatted: "0.000012", Measure: "cost" },
            { Name: "WhenStateRunning", RawValue: "1797365655697360", Formatted: "2026-12-15T20:14:15.697Z", Measure: "ts" },
            { Name: "WhenStateBlocked", RawValue: "1797365655713941", Formatted: "2026-12-15T20:14:15.713Z", Measure: "ts" },
            { Name: "WhenStateRunning", RawValue: "1797365656734108", Formatted: "2026-12-15T20:14:16.734Z", Measure: "ts" },
            { Name: "WhenStateBlocked", RawValue: "1797365656749232", Formatted: "2026-12-15T20:14:16.749Z", Measure: "ts" },
            { Name: "WhenStateRunning", RawValue: "1797365657767472", Formatted: "2026-12-15T20:14:17.767Z", Measure: "ts" },
            { Name: "SizePeakRowMemory", RawValue: "262144", Formatted: "256.000KB", Measure: "sz" },
            { Name: "WhenFinished", RawValue: "1797365657777782", Formatted: "2026-12-15T20:14:17.777Z", Measure: "ts" },
            { Name: "TimeElapsed", RawValue: "3175809400", Formatted: "3.175s", Measure: "ns" },
            { Name: "CostExecute", RawValue: "1579", Formatted: "0.001579", Measure: "cost" },
            { Name: "WhenStateCompleted", RawValue: "1797365657779174", Formatted: "2026-12-15T20:14:17.779Z", Measure: "ts" }
        ]
    }
} as WsWorkunits.Scope;
