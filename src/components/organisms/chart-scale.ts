/** Pure geometry helpers of the SVG charts (unit tested, no React). */

/**
 * Round axis ticks from 0 to at least `max`: steps of 1, 2 or 5 × 10^n.
 * `integers` keeps the step >= 1 (counts cannot be fractional).
 */
export function niceTicks(max: number, count = 4, integers = false): number[] {
  if (!Number.isFinite(max) || max <= 0) {
    return [0, 1];
  }
  const rawStep = max / count;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const residual = rawStep / magnitude;
  // Thresholds between the steps at their geometric means (as d3 does): ~count ticks.
  const nice =
    residual >= Math.sqrt(50) ? 10 : residual >= Math.sqrt(10) ? 5 : residual >= Math.SQRT2 ? 2 : 1;
  const step = integers ? Math.max(1, nice * magnitude) : nice * magnitude;
  const top = Math.ceil(max / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let index = 0; index * step <= top + step / 1e6; index += 1) {
    // Rounding keeps 0.1 + 0.2 style float noise out of the labels.
    ticks.push(Number((index * step).toPrecision(12)));
  }
  return ticks;
}

/** Shows at most `maxLabels` x-axis labels, evenly spaced, always including the last one. */
export function labelStep(points: number, maxLabels: number): number {
  return Math.max(1, Math.ceil(points / Math.max(1, maxLabels)));
}

/** Column with a rounded data end (top) and a square end at the baseline. */
export function roundedTopPath(x: number, y: number, width: number, height: number): string {
  const r = Math.min(4, width / 2, height);
  const right = x + width;
  const bottom = y + height;
  return (
    `M${x},${bottom}V${y + r}Q${x},${y} ${x + r},${y}` +
    `H${right - r}Q${right},${y} ${right},${y + r}V${bottom}Z`
  );
}

export interface XY {
  x: number;
  y: number;
}

/** Splits the points into unbroken runs: `null` means no data, which is not zero. */
export function runs(points: (XY | null)[]): XY[][] {
  const result: XY[][] = [];
  let current: XY[] = [];
  for (const point of points) {
    if (point) {
      current.push(point);
    } else if (current.length > 0) {
      result.push(current);
      current = [];
    }
  }
  if (current.length > 0) {
    result.push(current);
  }
  return result;
}

/** Line through each run (a gap where there is no data). */
export function linePath(points: (XY | null)[]): string {
  return runs(points)
    .map((run) => run.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x},${point.y}`))
    .flat()
    .join('');
}

/** Area under each run, closed on the baseline. */
export function areaPath(points: (XY | null)[], baseline: number): string {
  return runs(points)
    .filter((run) => run.length > 1)
    .map((run) => {
      const first = run[0];
      const last = run[run.length - 1];
      const line = run.map((point) => `L${point.x},${point.y}`).join('');
      return `M${first.x},${baseline}${line}L${last.x},${baseline}Z`;
    })
    .join('');
}
