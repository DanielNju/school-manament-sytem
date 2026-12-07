import { describe, expect, it } from 'vitest';
import { EXAMPLE_SCORE_BANDS, averagePoints, scoreToLevel, toPercent } from './cbc';

describe('scoreToLevel', () => {
  it('maps band boundaries correctly', () => {
    expect(scoreToLevel(90, 100, EXAMPLE_SCORE_BANDS)).toBe('EE1');
    expect(scoreToLevel(89, 100, EXAMPLE_SCORE_BANDS)).toBe('EE2');
    expect(scoreToLevel(0, 100, EXAMPLE_SCORE_BANDS)).toBe('BE2');
  });
  it('converts max marks other than 100 to percent first', () => {
    expect(toPercent(30, 60)).toBe(50);
    expect(scoreToLevel(54, 60, EXAMPLE_SCORE_BANDS)).toBe('EE1'); // 90%
  });
  it('rejects invalid scores', () => {
    expect(() => scoreToLevel(101, 100, EXAMPLE_SCORE_BANDS)).toThrow();
    expect(() => scoreToLevel(-1, 100, EXAMPLE_SCORE_BANDS)).toThrow();
    expect(() => toPercent(5, 0)).toThrow();
  });
});

describe('averagePoints', () => {
  it('ignores absent/exempt', () => {
    expect(averagePoints([6, 8, null])).toBe(7);
    expect(averagePoints([null, null])).toBeNull();
  });
});
