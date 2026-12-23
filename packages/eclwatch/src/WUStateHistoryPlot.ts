import * as Plot from "@observablehq/plot";
import type { IStateInterval } from "@hpcc-js/comms";

export const INACTIVE_STATE_COLOR = "#9e9e9e";

export const ACTIVE_STATE_COLORS: Readonly<Record<string, string>> = Object.freeze({
    Compiling: "#2196f3",
    Running: "#4caf50",
    Aborting: "#f44336",
    DebugRunning: "#9c27b0",
    UploadingFiles: "#ff9800"
});

export interface IWorkunitStateHistoryPlotOptions {
    intervals: IStateInterval[];
    isActiveState: (state: string) => boolean;
    formatTime: (whenUs: number) => string;
    formatDuration: (durationUs: number) => string;
    activeLabel: string;
    inactiveLabel: string;
    durationLabel: string;
    inProgressLabel: string;
    ariaLabel: string;
    height?: number;
    minimumSegmentWidth?: number;
}

export function plotWorkunitStateHistory(
    target: HTMLElement,
    options: IWorkunitStateHistoryPlotOptions
): HTMLElement | SVGSVGElement | undefined {
    const { intervals } = options;
    if (!intervals.length || !target.clientWidth) return undefined;

    const width = target.clientWidth;
    const height = options.height ?? 50;
    const minimumSegmentWidth = options.minimumSegmentWidth ?? 3;
    const marginLeft = 2;
    const marginRight = 2;
    const innerWidth = Math.max(width - marginLeft - marginRight, minimumSegmentWidth + 1);
    const startUs = Math.min(...intervals.map(interval => interval.startUs));
    const endUs = Math.max(...intervals.map(interval => interval.endUs));
    const domainSpanUs = Math.max(endUs - startUs, 1000);
    // Extend the domain just enough to keep terminal zero-length segments visible.
    const minimumDurationUs = minimumSegmentWidth * domainSpanUs / (innerWidth - minimumSegmentWidth);
    const domainEndUs = endUs + minimumDurationUs;
    const colorDomain = ["Inactive", ...Object.keys(ACTIVE_STATE_COLORS)];
    const colorRange = [INACTIVE_STATE_COLOR, ...Object.values(ACTIVE_STATE_COLORS)];

    const data = intervals.map(interval => {
        const active = options.isActiveState(interval.state);
        return {
            interval,
            state: interval.state,
            colorKey: active && ACTIVE_STATE_COLORS[interval.state] ? interval.state : "Inactive",
            startUs: interval.startUs,
            durationUs: interval.durationUs,
            drawEndUs: Math.max(interval.endUs, interval.startUs + minimumDurationUs),
            active
        };
    });
    const middleUs = (startUs + domainEndUs) / 2;
    const tooltipTitle = (datum: typeof data[number]) => {
        const category = datum.active ? options.activeLabel : options.inactiveLabel;
        const end = datum.interval.open ? options.inProgressLabel : options.formatTime(datum.interval.endUs);
        const duration = options.formatDuration(datum.interval.durationUs);
        return `${datum.state} (${category})\n${options.formatTime(datum.interval.startUs)} -> ${end}\n${options.durationLabel}: ${duration}${datum.interval.open ? ` (${options.inProgressLabel})` : ""}`;
    };
    const tips = [
        { data: data.filter(datum => (datum.startUs + datum.interval.endUs) / 2 < middleUs), anchor: "left" as const },
        { data: data.filter(datum => (datum.startUs + datum.interval.endUs) / 2 >= middleUs), anchor: "right" as const }
    ].filter(tip => tip.data.length).map(({ data: tipData, anchor }) => Plot.tip(tipData, Plot.pointerX({
        x: datum => (datum.startUs + datum.interval.endUs) / 2,
        y: 0.5,
        title: tooltipTitle,
        anchor,
        // Default radius is 40px, which leaves most of a long segment without a tooltip.
        maxRadius: Infinity
    })));

    const svg = Plot.plot({
        width,
        height,
        marginTop: 2,
        marginRight,
        marginBottom: 22,
        marginLeft,
        style: { display: "block", maxWidth: "100%", height: "auto", overflow: "visible" },
        color: {
            type: "ordinal",
            domain: colorDomain,
            range: colorRange,
            legend: false
        },
        // Keep positions in microseconds; only the displayed ticks are converted to local time.
        x: {
            type: "linear",
            domain: [startUs, domainEndUs],
            label: null,
            tickFormat: (whenUs: number) => {
                const date = new Date(whenUs / 1000);
                const time = date.toLocaleTimeString([], {
                    hourCycle: "h23",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit"
                });
                return domainSpanUs >= 86400000000 ? `${date.toLocaleDateString()} ${time}` : time;
            }
        },
        y: { domain: [0, 1], axis: null, label: null, nice: false },
        marks: [
            Plot.rect(data, {
                x1: "startUs",
                x2: "drawEndUs",
                y1: 0,
                y2: 1,
                fill: "colorKey",
                // A widened short segment can extend under its neighbor. Paint the longest segments first
                // so the shortest are drawn on top and keep their minimum visible width.
                sort: { value: "durationUs", order: "descending" }
            }),
            ...tips
        ]
    });
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", options.ariaLabel);
    return svg;
}
