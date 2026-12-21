import { describe, expect, it, vi } from "vitest";

import { extractStateHistory, IStateHistoryEntry, toStateIntervals, Workunit, WUStateID } from "@hpcc-js/comms";
import { blockedRunningGlobalScope } from "./fixtures/workunitStateHistory.ts";

const entry = (state: string, whenUs: number): IStateHistoryEntry => ({ state, whenUs, when: new Date(whenUs / 1000) });

describe("toStateIntervals", () => {
    it("ends each interval where the next begins and gives a completed workunit a zero-length last interval", () => {
        const intervals = toStateIntervals(extractStateHistory([blockedRunningGlobalScope]), { complete: true });

        expect(intervals.length).toBe(12);
        for (let i = 0; i < intervals.length - 1; ++i) {
            expect(intervals[i].endUs).toBe(intervals[i + 1].startUs);
            expect(intervals[i].open).toBe(false);
        }
        expect(intervals[11]).toMatchObject({ state: "Completed", durationUs: 0, open: false });
    });

    it("extends the last interval of an incomplete workunit to now", () => {
        const intervals = toStateIntervals([entry("Submitted", 100), entry("Running", 200)], { complete: false, nowUs: 500 });

        expect(intervals[1]).toEqual({ state: "Running", startUs: 200, endUs: 500, durationUs: 300, open: true });
    });

    it("keeps ties as zero-length intervals and never returns a negative duration", () => {
        const intervals = toStateIntervals([entry("Submitted", 100), entry("Blocked", 100), entry("Running", 300)], { complete: false, nowUs: 250 });

        expect(intervals.map(i => i.durationUs)).toEqual([0, 200, 0]);
        expect(intervals[2].endUs).toBe(300);
    });

    it("returns nothing for an empty history", () => {
        expect(toStateIntervals([], { complete: false })).toEqual([]);
    });
});

describe("Workunit.fetchStateIntervals", () => {
    it("closes Archived without requiring an intermediate execution outcome", async () => {
        const wu = Workunit.attach({ baseUrl: "" }, "W20200101-000001");
        vi.spyOn(wu, "StateID", "get").mockReturnValue(WUStateID.Archived);
        vi.spyOn(wu, "fetchStateHistory").mockResolvedValue([entry("Running", 100), entry("Archived", 300)]);
        try {
            expect(await wu.fetchStateIntervals(1000)).toEqual([
                { state: "Running", startUs: 100, endUs: 300, durationUs: 200, open: false },
                { state: "Archived", startUs: 300, endUs: 300, durationUs: 0, open: false }
            ]);
        } finally {
            vi.restoreAllMocks();
        }
    });
});
