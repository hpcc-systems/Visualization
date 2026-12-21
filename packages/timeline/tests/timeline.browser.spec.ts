import { Class, EntityCard, HTMLWidget, Icon, SVGWidget } from "@hpcc-js/common";
import { describe, it, expect } from "vitest";
import { classDef, data, render } from "../../common/tests/index.ts";

const urlSearch: string = "";

describe("@hpcc-js/timeline", async () => {
    const timeline = await import("@hpcc-js/timeline");
    const { MiniGantt, ReactAxisGantt, ReactAxisGanttSeries, ReactGantt, ReactTimeline, ReactTimelineSeries } = timeline;

    it.each([
        { mode: "default", stroke: 0 },
        { mode: "default", stroke: 1 },
        { mode: "scale-all", stroke: 0 },
        { mode: "scale-all", stroke: 1 }
    ] as const)("keeps a 3px minimum while zooming in $mode mode with stroke $stroke", async ({ mode, stroke }) => {
        const target = document.createElement("div");
        document.body.appendChild(target);
        const widget = new ReactGantt()
            .target(target)
            .resize({ width: 400, height: 100 })
            .renderMode(mode)
            .strokeWidth(stroke)
            .smallestRangeWidth(3)
            .data([["zero", 0, 0], ["tiny", 20, 20.5], ["long", 30, 100]]);
        widget._minStart = 0;
        widget._maxEnd = 100;
        try {
            await widget.renderPromise();
            const rects = target.querySelectorAll(".item rect");
            expect(rects.length).toBe(3);
            for (const k of [1, 0.1, 2, 16, 1]) {
                widget.zoomed({ x: 0, y: 0, k });
                expect(rects[0].getBoundingClientRect().width).toBeCloseTo(3, 3);
                expect(rects[1].getBoundingClientRect().width).toBeCloseTo(
                    Math.max(mode === "scale-all" ? (2 - 2 * stroke) * k : 2 * k - 2 * stroke, 3), 3
                );
                expect(rects[2].getBoundingClientRect().width).toBeCloseTo(
                    mode === "scale-all" ? (280 - 2 * stroke) * k : 280 * k - 2 * stroke, 3
                );
            }
        } finally {
            widget.target(null);
            target.remove();
        }
    });

    it("reclaims the top axis height when hidden and restores it when shown again", async () => {
        const target = document.createElement("div");
        document.body.appendChild(target);
        const widget = new ReactAxisGanttSeries()
            .target(target)
            .resize({ width: 400, height: 100 })
            .data([["Running", 0, 100]]);
        try {
            await widget.renderPromise();
            const header = target.querySelector("header")!;
            const body = target.querySelector(".body")!;
            const originalHeight = body.getBoundingClientRect().height;
            expect(getComputedStyle(header).display).not.toBe("none");

            widget.showTop(false);
            await widget.renderPromise();
            expect(getComputedStyle(header).display).toBe("none");
            expect(body.getBoundingClientRect().height).toBeGreaterThan(originalHeight);
            expect(target.querySelector(".footer")!.getBoundingClientRect().height).toBeGreaterThan(0);

            widget.showTop(true);
            await widget.renderPromise();
            expect(getComputedStyle(header).display).not.toBe("none");
            expect(body.getBoundingClientRect().height).toBe(originalHeight);
        } finally {
            widget.target(null);
            target.remove();
        }
    });

    for (const key in timeline) {
        const item = (timeline as any)[key];
        if (item) {
            if (!urlSearch || urlSearch === item.prototype.constructor.name) {
                describe(`${item.prototype?.constructor?.name}`, () => {
                    it("Simple", () => {
                        expect(true).to.be.true;
                    });
                    if (item.prototype instanceof Class) {
                        classDef("timeline", item);
                    }
                    if (item.prototype instanceof HTMLWidget || item.prototype instanceof SVGWidget) {
                        switch (item.prototype.constructor) {
                            case ReactGantt:
                            case ReactAxisGantt:
                                render(new item.prototype.constructor()
                                    .data([
                                        ["item-1", 0, 1],
                                        ["item-2", 99, 999]
                                    ])
                                );
                                break;
                            case ReactAxisGanttSeries:
                                render(new ReactAxisGanttSeries()
                                    .columns(["Label", "start", "end", "category"])
                                    .seriesColumn("category")
                                    .data([
                                        ["item-1", 7, 45, "A"],
                                        ["item-2", 11, 16, "B"],
                                        ["item-3", 16, 25, "C"],
                                        ["item-3a", 9, 17, "D"],
                                        ["item-3b", 22, 72, "A"],
                                        ["item-3c", 23, 29, "C"],
                                        ["item-3d", 24, 67, "D"],
                                        ["item-3e", 20, 25, "B"],
                                        ["item-4", 1, 20, "D"],
                                        ["item-6", 10, 50, "B"],
                                        ["item-7", 3, 40, "A"]
                                    ])
                                );
                                break;
                            case ReactTimelineSeries:
                                render(new ReactTimelineSeries()
                                    .timePattern("%Y-%m-%dT%H:%M:%S.%LZ")
                                    .columns(["Label", "start", "end", "category"])
                                    .seriesColumn("category")
                                    .data([
                                        ["item-1", "2016-07-01T09:10:00.0Z", "2016-07-01T09:45:00.0Z", "A"],
                                        ["item-2", "2016-07-01T11:00:00.0Z", "2016-07-01T12:00:00.0Z", "B"],
                                        ["item-3", "2016-07-01T09:20:00.0Z", "2016-07-01T12:20:00.0Z", "C"],
                                        ["item-3a", "2016-07-01T09:21:00.0Z", "2016-07-01T12:11:00.0Z", "D"],
                                        ["item-3b", "2016-07-01T09:22:00.0Z", "2016-07-01T12:12:00.0Z", "E"],
                                        ["item-3c", "2016-07-01T09:23:00.0Z", "2016-07-01T12:13:00.0Z", "A"],
                                        ["item-3d", "2016-07-01T09:24:00.0Z", "2016-07-01T12:14:00.0Z", "B"],
                                        ["item-3e", "2016-07-01T09:25:00.0Z", "2016-07-01T12:15:00.0Z", "A"],
                                        ["item-4", "2016-07-01T09:15:00.0Z", "2016-07-01T12:20:00.0Z", "C"],
                                        ["item-6", "2016-07-01T10:00:00.0Z", "2016-07-01T10:50:00.0Z", "A"],
                                        ["item-7", "2016-07-01T10:30:01.0Z", "2016-07-01T10:40:00.0Z", "B"]
                                    ])
                                );
                                break;
                            case ReactTimeline:
                                render(new ReactTimeline()
                                    .timePattern("%Y-%m-%dT%H:%M:%S.%LZ")
                                    .data([
                                        ["item-1", "2016-07-01T09:10:00.0Z", "2016-07-01T09:45:00.0Z"],
                                        ["item-2", "2016-07-01T11:00:00.0Z", "2016-07-01T12:00:00.0Z"],
                                        ["item-3", "2016-07-01T09:20:00.0Z", "2016-07-01T12:20:00.0Z"],
                                        ["item-3a", "2016-07-01T09:21:00.0Z", "2016-07-01T12:11:00.0Z"],
                                        ["item-3b", "2016-07-01T09:22:00.0Z", "2016-07-01T12:12:00.0Z"],
                                        ["item-3c", "2016-07-01T09:23:00.0Z", "2016-07-01T12:13:00.0Z"],
                                        ["item-3d", "2016-07-01T09:24:00.0Z", "2016-07-01T12:14:00.0Z"],
                                        ["item-3e", "2016-07-01T09:25:00.0Z", "2016-07-01T12:15:00.0Z"],
                                        ["item-4", "2016-07-01T09:15:00.0Z", "2016-07-01T12:20:00.0Z"],
                                        ["item-6", "2016-07-01T10:00:00.0Z", "2016-07-01T10:50:00.0Z"],
                                        ["item-7", "2016-07-01T10:30:01.0Z", "2016-07-01T10:40:00.0Z"]
                                    ])
                                );
                                break;
                            case MiniGantt:
                                render(new MiniGantt()
                                    .timePattern("%Y-%m-%dT%H:%M:%S.%LZ")
                                    .tickFormat("%H:%M")
                                    .data([
                                        ["Start", "2016-07-01T09:12:15.0Z"],
                                        ["item-1", "2016-07-01T09:10:00.0Z", "2016-07-01T09:45:00.0Z"],
                                        ["item-2", "2016-07-01T11:00:00.0Z", "2016-07-01T12:00:00.0Z"],
                                        ["item-3", "2016-07-01T09:20:00.0Z", "2016-07-01T12:20:00.0Z"],
                                        ["item-3a", "2016-07-01T09:21:00.0Z", "2016-07-01T12:11:00.0Z"],
                                        ["item-3b", "2016-07-01T09:22:00.0Z", "2016-07-01T12:12:00.0Z"],
                                        ["item-3c", "2016-07-01T09:23:00.0Z", "2016-07-01T12:13:00.0Z"],
                                        ["item-3d", "2016-07-01T09:24:00.0Z", "2016-07-01T12:14:00.0Z"],
                                        ["item-3e", "2016-07-01T09:25:00.0Z", "2016-07-01T12:15:00.0Z"],
                                        ["item-4", "2016-07-01T09:15:00.0Z", "2016-07-01T12:20:00.0Z"],
                                        ["item-6", "2016-07-01T10:00:00.0Z", "2016-07-01T10:50:00.0Z"],
                                        ["item-7", "2016-07-01T10:30:01.0Z", "2016-07-01T10:40:00.0Z"],
                                        ["10 O'Clock", "2016-07-01T10:00:00.0Z"],
                                        ["Finish", "2016-07-01T12:30:45.0Z"]
                                    ])
                                );
                                break;

                            default:
                                it("Has render test", () => {
                                    expect(false).to.be.true;
                                });
                        }
                    }
                });
            }
        }
    }
});
