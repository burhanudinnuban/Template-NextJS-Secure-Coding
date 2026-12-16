'use client';

import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { cn } from '@/lib/utils';
import { areaPath, labelStep, linePath, niceTicks, roundedTopPath, runs } from './chart-scale';

/** Categorical slot (fixed order, see `--chart-*` in globals.css). */
export type ChartTone = 1 | 2 | 3;

const FILL: Record<ChartTone, string> = {
  1: 'fill-chart-1',
  2: 'fill-chart-2',
  3: 'fill-chart-3',
};
const STROKE: Record<ChartTone, string> = {
  1: 'stroke-chart-1',
  2: 'stroke-chart-2',
  3: 'stroke-chart-3',
};
const SWATCH: Record<ChartTone, string> = {
  1: 'bg-chart-1',
  2: 'bg-chart-2',
  3: 'bg-chart-3',
};

export interface ChartSeries {
  label: string;
  tone: ChartTone;
}

export interface ChartPoint {
  /** Full label for the readout and the table, e.g. "Mon, 16 Dec 13:00". */
  label: string;
  /** Axis label, e.g. "13:00". */
  shortLabel: string;
  /** One value per series; `null` = no data (a line chart leaves a gap). */
  values: (number | null)[];
}

export interface TimeSeriesChartProps {
  /** `columns`: stacked columns (every series). `line`: the first series as a line. */
  kind: 'columns' | 'line';
  /** Accessible name of the chart and caption of its table view. */
  title: string;
  series: ChartSeries[];
  points: ChartPoint[];
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;
  /** Columns: name of the stacked total (readout and table). */
  totalLabel?: string;
  /** Readout text while no period is selected. */
  hint: string;
  tableToggleLabel: string;
  /** Header of the period column in the table view. */
  periodLabel: string;
  /** Values are counts: whole-number ticks. */
  integers?: boolean;
  /** A refetch is running: keep the previous picture, dimmed (no skeleton, no layout jump). */
  stale?: boolean;
}

const HEIGHT = 240;
const MARGIN = { top: 12, right: 16, bottom: 28, left: 52 };
const MAX_BAR_WIDTH = 24;
const SEGMENT_GAP = 2;
const MIN_LABEL_SPACING = 64;

/** Width of the element, kept up to date (charts are drawn in real pixels, not stretched). */
function useElementWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver((entries) => {
      const entry = entries.at(0);
      if (entry) {
        setWidth(Math.floor(entry.contentRect.width));
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

const sum = (values: (number | null)[]) => values.reduce<number>((total, v) => total + (v ?? 0), 0);

/**
 * Time series as SVG (no HTML injection, no inline styles: CSP friendly).
 *
 * Accessible by design: a legend names every series, hovering or the arrow keys (after
 * focusing the chart) show every value of a period in a live readout, and a table view
 * lists all values — the colours are never the only way to read the chart.
 */
export function TimeSeriesChart({
  kind,
  title,
  series,
  points,
  formatValue,
  formatTick,
  totalLabel,
  hint,
  tableToggleLabel,
  periodLabel,
  integers = false,
  stale = false,
}: TimeSeriesChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(containerRef);
  const [active, setActive] = useState<number | null>(null);
  const readoutId = useId();

  const shown = kind === 'line' ? series.slice(0, 1) : series;
  const stackTotals = points.map((point) =>
    kind === 'line' ? (point.values[0] ?? 0) : sum(point.values),
  );
  const ticks = niceTicks(Math.max(0, ...stackTotals), 4, integers);
  const top = ticks.at(-1) ?? 1;
  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const baseline = MARGIN.top + plotHeight;
  const band = points.length > 0 ? plotWidth / points.length : 0;
  const y = (value: number) => baseline - (value / top) * plotHeight;
  const xCenter = (index: number) => MARGIN.left + band * index + band / 2;
  const step = labelStep(points.length, Math.floor(plotWidth / MIN_LABEL_SPACING));
  const activePoint = active === null ? undefined : points[active];

  const select = (index: number) =>
    setActive(Math.min(points.length - 1, Math.max(0, Math.floor(index))));

  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    if (points.length === 0) {
      return;
    }
    const current = active ?? points.length;
    const moves: Partial<Record<string, number>> = {
      ArrowLeft: current - 1,
      ArrowRight: active === null ? points.length - 1 : current + 1,
      Home: 0,
      End: points.length - 1,
    };
    const next = moves[event.key];
    if (next !== undefined) {
      event.preventDefault();
      select(next);
    } else if (event.key === 'Escape') {
      setActive(null);
    }
  };

  const onPointerMove = (event: PointerEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && points.length > 0) {
      select(((event.clientX - rect.left) / rect.width) * points.length);
    }
  };

  const barWidth = Math.max(1, Math.min(MAX_BAR_WIDTH, band * 0.6));
  const linePoints = points.map((point, index) => {
    const value = point.values.at(0) ?? null;
    return value === null ? null : { x: xCenter(index), y: y(value) };
  });
  const lineRuns = runs(linePoints);
  const activeLinePoint = active === null ? null : linePoints[active];

  return (
    <div className="space-y-3">
      {shown.length > 1 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-soft">
          {shown.map((item) => (
            <li key={item.label} className="inline-flex items-center gap-2">
              <span aria-hidden="true" className={cn('size-2.5 rounded-xs', SWATCH[item.tone])} />
              {item.label}
            </li>
          ))}
        </ul>
      )}

      <div id={readoutId} aria-live="polite" className="min-h-5 text-sm">
        {activePoint ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-medium text-fg">{activePoint.label}</span>
            {totalLabel && kind === 'columns' && (
              <span>
                <strong className="font-semibold text-fg tabular-nums">
                  {formatValue(sum(activePoint.values))}
                </strong>{' '}
                <span className="text-fg-muted">{totalLabel}</span>
              </span>
            )}
            {shown.map((item, index) => {
              const value = activePoint.values[index] ?? null;
              return (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn('h-0.5 w-3 rounded-full', SWATCH[item.tone])}
                  />
                  <strong className="font-semibold text-fg tabular-nums">
                    {value === null ? '–' : formatValue(value)}
                  </strong>
                  <span className="text-fg-muted">{item.label}</span>
                </span>
              );
            })}
          </div>
        ) : (
          <span className="text-fg-muted">{hint}</span>
        )}
      </div>

      <div
        ref={containerRef}
        className={cn('h-60 w-full transition-opacity', stale && 'opacity-50')}
      >
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={title}
            aria-describedby={readoutId}
            tabIndex={0}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            className="block rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            {/* Grid and y axis: recessive hairlines. */}
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={MARGIN.left}
                  x2={width - MARGIN.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  strokeWidth={1}
                  className={tick === 0 ? 'stroke-line-strong' : 'stroke-line'}
                />
                <text
                  x={MARGIN.left - 8}
                  y={y(tick) + 4}
                  textAnchor="end"
                  className="fill-fg-muted text-[11px] tabular-nums"
                >
                  {formatTick(tick)}
                </text>
              </g>
            ))}

            {points.map((point, index) => {
              if ((points.length - 1 - index) % step !== 0) {
                return null;
              }
              const x = xCenter(index);
              const anchor = x - 28 < 0 ? 'start' : x + 28 > width ? 'end' : ('middle' as const);
              return (
                <text
                  key={point.label}
                  x={x}
                  y={HEIGHT - 8}
                  textAnchor={anchor}
                  className="fill-fg-muted text-[11px] tabular-nums"
                >
                  {point.shortLabel}
                </text>
              );
            })}

            {kind === 'columns' &&
              points.map((point, index) => {
                const topIndex = point.values.findLastIndex((value) => (value ?? 0) > 0);
                const x = xCenter(index) - barWidth / 2;
                let base = 0;
                return (
                  <g
                    key={point.label}
                    className={cn(
                      'transition-opacity',
                      active !== null && active !== index && 'opacity-40',
                    )}
                  >
                    {shown.map((item, seriesIndex) => {
                      const value = point.values[seriesIndex] ?? 0;
                      if (value <= 0) {
                        return null;
                      }
                      const bottom = y(base) - (base > 0 ? SEGMENT_GAP : 0);
                      base += value;
                      const height = bottom - y(base);
                      if (height <= 0) {
                        return null;
                      }
                      return seriesIndex === topIndex ? (
                        <path
                          key={item.label}
                          d={roundedTopPath(x, y(base), barWidth, height)}
                          className={FILL[item.tone]}
                        />
                      ) : (
                        <rect
                          key={item.label}
                          x={x}
                          y={y(base)}
                          width={barWidth}
                          height={height}
                          className={FILL[item.tone]}
                        />
                      );
                    })}
                  </g>
                );
              })}

            {kind === 'line' && shown[0] && (
              <g>
                <path
                  d={areaPath(linePoints, baseline)}
                  className={cn(FILL[shown[0].tone], 'opacity-10')}
                />
                <path
                  d={linePath(linePoints)}
                  fill="none"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={STROKE[shown[0].tone]}
                />
                {/* A run of one point has no line: mark it, and mark the end of the series. */}
                {lineRuns
                  .filter((run, index) => run.length === 1 || index === lineRuns.length - 1)
                  .map((run) => {
                    const point = run.at(-1);
                    return point ? (
                      <circle
                        key={`${point.x}`}
                        cx={point.x}
                        cy={point.y}
                        r={4}
                        strokeWidth={2}
                        className={cn(FILL[shown[0].tone], 'stroke-surface')}
                      />
                    ) : null;
                  })}
              </g>
            )}

            {/* Line charts: a crosshair finds the period (columns highlight themselves). */}
            {kind === 'line' && active !== null && (
              <line
                x1={xCenter(active)}
                x2={xCenter(active)}
                y1={MARGIN.top}
                y2={baseline}
                strokeWidth={1}
                className="pointer-events-none stroke-line-strong"
              />
            )}
            {kind === 'line' && activeLinePoint && shown[0] && (
              <circle
                cx={activeLinePoint.x}
                cy={activeLinePoint.y}
                r={5}
                strokeWidth={2}
                className={cn('pointer-events-none stroke-surface', FILL[shown[0].tone])}
              />
            )}

            {/* Hit area: the whole period, not only the painted mark. */}
            <rect
              x={MARGIN.left}
              y={MARGIN.top}
              width={plotWidth}
              height={plotHeight}
              fill="transparent"
              onPointerMove={onPointerMove}
              onPointerLeave={() => setActive(null)}
            />
          </svg>
        )}
      </div>

      <details className="text-sm">
        <summary className="cursor-pointer font-medium text-accent hover:underline">
          {tableToggleLabel}
        </summary>
        <div className="mt-2 max-h-72 overflow-auto rounded-lg border border-line">
          <table className="w-full text-left">
            <caption className="sr-only">{title}</caption>
            <thead className="sticky top-0 bg-surface-muted text-xs text-fg-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  {periodLabel}
                </th>
                {shown.map((item) => (
                  <th key={item.label} scope="col" className="px-3 py-2 text-right font-medium">
                    {item.label}
                  </th>
                ))}
                {totalLabel && kind === 'columns' && (
                  <th scope="col" className="px-3 py-2 text-right font-medium">
                    {totalLabel}
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {points.map((point) => (
                <tr key={point.label}>
                  <th
                    scope="row"
                    className="px-3 py-1.5 font-normal whitespace-nowrap text-fg-soft"
                  >
                    {point.label}
                  </th>
                  {shown.map((item, index) => {
                    const value = point.values[index] ?? null;
                    return (
                      <td key={item.label} className="px-3 py-1.5 text-right text-fg tabular-nums">
                        {value === null ? '–' : formatValue(value)}
                      </td>
                    );
                  })}
                  {totalLabel && kind === 'columns' && (
                    <td className="px-3 py-1.5 text-right font-medium text-fg tabular-nums">
                      {formatValue(sum(point.values))}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
