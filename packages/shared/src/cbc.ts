/**
 * CBC defaults (docs/CBC-SPECIFICATION.md §3). These are SEED DEFAULTS ONLY —
 * the school confirms level names, points and bands against current KNEC / Ministry guidance.
 */
export interface RatingLevel {
  code: string;
  band: string;
  points: number;
  descriptor: string;
}

export const DEFAULT_RATING_LEVELS: RatingLevel[] = [
  { code: 'EE1', band: 'Exceeds Expectation', points: 8, descriptor: 'Outstanding' },
  { code: 'EE2', band: 'Exceeds Expectation', points: 7, descriptor: 'Very good' },
  { code: 'ME1', band: 'Meets Expectation', points: 6, descriptor: 'Good' },
  { code: 'ME2', band: 'Meets Expectation', points: 5, descriptor: 'Fair' },
  { code: 'AE1', band: 'Approaches Expectation', points: 4, descriptor: 'Needs some support' },
  { code: 'AE2', band: 'Approaches Expectation', points: 3, descriptor: 'Needs support' },
  { code: 'BE1', band: 'Below Expectation', points: 2, descriptor: 'Needs significant support' },
  { code: 'BE2', band: 'Below Expectation', points: 1, descriptor: 'Needs intensive support' },
];

export const CORE_COMPETENCIES = [
  'Communication and collaboration',
  'Critical thinking and problem solving',
  'Creativity and imagination',
  'Citizenship',
  'Digital literacy',
  'Learning to learn',
  'Self-efficacy',
] as const;

export const VALUES = [
  'Love',
  'Responsibility',
  'Respect',
  'Unity',
  'Peace',
  'Patriotism',
  'Social justice',
  'Integrity',
] as const;

/** A score band: inclusive min, inclusive max, in percent */
export interface ScoreBand {
  minPercent: number;
  maxPercent: number;
  levelCode: string;
}

/** Example bands for tests/demo ONLY. Real bands are school configuration. */
export const EXAMPLE_SCORE_BANDS: ScoreBand[] = [
  { minPercent: 90, maxPercent: 100, levelCode: 'EE1' },
  { minPercent: 75, maxPercent: 89.99, levelCode: 'EE2' },
  { minPercent: 58, maxPercent: 74.99, levelCode: 'ME1' },
  { minPercent: 41, maxPercent: 57.99, levelCode: 'ME2' },
  { minPercent: 31, maxPercent: 40.99, levelCode: 'AE1' },
  { minPercent: 21, maxPercent: 30.99, levelCode: 'AE2' },
  { minPercent: 11, maxPercent: 20.99, levelCode: 'BE1' },
  { minPercent: 0, maxPercent: 10.99, levelCode: 'BE2' },
];

/** Convert a raw mark to a percentage, rounded to 2 dp. */
export function toPercent(score: number, maxMarks: number): number {
  if (!(maxMarks > 0)) throw new RangeError('maxMarks must be > 0');
  if (score < 0 || score > maxMarks) throw new RangeError('score out of range');
  return Math.round((score / maxMarks) * 10000) / 100;
}

/** Single shared score → level conversion so every screen and report agrees. */
export function scoreToLevel(score: number, maxMarks: number, bands: ScoreBand[]): string | null {
  const pct = toPercent(score, maxMarks);
  const band = bands.find((b) => pct >= b.minPercent && pct <= b.maxPercent);
  return band ? band.levelCode : null;
}

/**
 * Average assessment points within one learning-area result only, ignoring
 * absent/exempt entries. Never use this across learning areas to rank learners;
 * the school baseline explicitly prohibits an overall aggregate.
 */
export function averagePoints(points: (number | null)[]): number | null {
  const valid = points.filter((p): p is number => p !== null);
  if (valid.length === 0) return null;
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 100) / 100;
}
