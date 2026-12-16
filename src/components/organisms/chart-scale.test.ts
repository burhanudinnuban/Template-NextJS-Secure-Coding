import { areaPath, labelStep, linePath, niceTicks, roundedTopPath, runs } from './chart-scale';

describe('niceTicks', () => {
  it('uses round steps that cover the maximum', () => {
    expect(niceTicks(87)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(niceTicks(1000)).toEqual([0, 200, 400, 600, 800, 1000]);
    expect(niceTicks(0.9)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
  });

  it('keeps whole-number steps for counts', () => {
    expect(niceTicks(3, 4, true)).toEqual([0, 1, 2, 3]);
    expect(niceTicks(2, 4)).toEqual([0, 0.5, 1, 1.5, 2]);
  });

  it('draws an empty scale without data', () => {
    expect(niceTicks(0)).toEqual([0, 1]);
    expect(niceTicks(Number.NaN)).toEqual([0, 1]);
  });
});

describe('labelStep', () => {
  it('thins the labels out to what fits', () => {
    expect(labelStep(24, 12)).toBe(2);
    expect(labelStep(8, 12)).toBe(1);
    expect(labelStep(31, 0)).toBe(31);
  });
});

describe('paths', () => {
  it('rounds only the data end of a column', () => {
    expect(roundedTopPath(10, 20, 24, 100)).toBe('M10,120V24Q10,20 14,20H30Q34,20 34,24V120Z');
    // A sliver is never rounded more than it is tall.
    expect(roundedTopPath(0, 0, 24, 2)).toBe('M0,2V2Q0,0 2,0H22Q24,0 24,2V2Z');
  });

  it('breaks the line where there is no data', () => {
    const points = [{ x: 0, y: 5 }, { x: 1, y: 6 }, null, { x: 3, y: 7 }, { x: 4, y: 8 }];

    expect(runs(points)).toHaveLength(2);
    expect(linePath(points)).toBe('M0,5L1,6M3,7L4,8');
    expect(areaPath(points, 10)).toBe('M0,10L0,5L1,6L1,10ZM3,10L3,7L4,8L4,10Z');
    expect(linePath([null, null])).toBe('');
  });
});
