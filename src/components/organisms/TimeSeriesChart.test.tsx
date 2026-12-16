import { fireEvent, render, screen, within } from '@testing-library/react';
import { type ChartPoint, TimeSeriesChart } from './TimeSeriesChart';

/** jsdom has no layout: report a fixed width. */
class FixedWidthObserver {
  constructor(private readonly callback: ResizeObserverCallback) {}
  observe(target: Element) {
    this.callback(
      [{ target, contentRect: { width: 640 } } as unknown as ResizeObserverEntry],
      this,
    );
  }
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', FixedWidthObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const points: ChartPoint[] = [
  { label: 'Mon 10:00', shortLabel: '10:00', values: [90, 8, 2] },
  { label: 'Mon 11:00', shortLabel: '11:00', values: [0, 0, 0] },
  { label: 'Mon 12:00', shortLabel: '12:00', values: [40, 5, 0] },
];

function renderColumns() {
  return render(
    <TimeSeriesChart
      kind="columns"
      title="Requests per hour"
      integers
      series={[
        { label: 'Successful', tone: 1 },
        { label: 'Client errors', tone: 2 },
        { label: 'Server errors', tone: 3 },
      ]}
      points={points}
      totalLabel="Total"
      formatValue={(value) => String(value)}
      formatTick={(value) => String(value)}
      hint="Hover the chart"
      tableToggleLabel="Show table"
      periodLabel="Period"
    />,
  );
}

describe('TimeSeriesChart', () => {
  it('names every series in a legend and the chart itself', () => {
    renderColumns();

    expect(screen.getByRole('img', { name: 'Requests per hour' })).toBeTruthy();
    const legend = screen.getAllByRole('list')[0];
    expect(
      within(legend)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Successful', 'Client errors', 'Server errors']);
  });

  it('reads out a period with the keyboard', () => {
    renderColumns();
    const chart = screen.getByRole('img', { name: 'Requests per hour' });
    const readout = () =>
      document.getElementById(chart.getAttribute('aria-describedby') ?? '')?.textContent;
    expect(readout()).toBe('Hover the chart');

    // The first arrow press selects the latest period, the next ones move back in time.
    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    expect(readout()).toContain('Mon 12:00');
    fireEvent.keyDown(chart, { key: 'Home' });
    expect(readout()).toContain('Mon 10:00');
    expect(readout()).toContain('100 Total');
    expect(readout()).toContain('2Server errors');

    fireEvent.keyDown(chart, { key: 'Escape' });
    expect(readout()).toBe('Hover the chart');
  });

  it('lists every value in a table view', () => {
    renderColumns();

    const table = screen.getByRole('table', { name: 'Requests per hour' });
    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(4);
    expect(rows[1]?.textContent).toBe('Mon 10:009082100');
  });

  it('leaves a gap in a line where there is no data', () => {
    const { container } = render(
      <TimeSeriesChart
        kind="line"
        title="Latency"
        series={[{ label: 'Average', tone: 1 }]}
        points={[
          { label: 'a', shortLabel: 'a', values: [10] },
          { label: 'b', shortLabel: 'b', values: [null] },
          { label: 'c', shortLabel: 'c', values: [30] },
          { label: 'd', shortLabel: 'd', values: [20] },
        ]}
        formatValue={(value) => `${value} ms`}
        formatTick={(value) => String(value)}
        hint="Hover"
        tableToggleLabel="Show table"
        periodLabel="Period"
      />,
    );

    const line = container.querySelector('path[fill="none"]');
    expect(line?.getAttribute('d')?.match(/M/g)).toHaveLength(2);
    // One series: no legend box.
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    expect(within(screen.getByRole('table')).getAllByRole('row')[2]?.textContent).toBe('b–');
  });
});
