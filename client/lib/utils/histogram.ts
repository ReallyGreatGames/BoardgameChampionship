const MAX_COLUMNS = 12;
const NICE_FACTORS = [1, 2, 5];

export type Histogram = {
  mode: "values" | "ranges";
  step: number;
  columns: { start: number; count: number }[];
};

const clean = (value: number) => Number(value.toPrecision(12));

function columnIndex(value: number, start: number, step: number): number {
  return Math.max(0, Math.floor(clean((value - start) / step)));
}

function* niceSteps(smallest: number): Generator<number> {
  for (let power = Math.floor(Math.log10(smallest)); ; power++) {
    for (const factor of NICE_FACTORS) {
      yield clean(factor * 10 ** power);
    }
  }
}

export function buildHistogram(
  counts: readonly { value: string; count: number }[],
  integers: boolean,
): Histogram | null {
  const entries = counts
    .filter((entry) => entry.count > 0)
    .map((entry) => ({ value: Number(entry.value), count: entry.count }));
  if (entries.length < 2) {
    return null;
  }
  const min = Math.min(...entries.map((entry) => entry.value));
  const max = Math.max(...entries.map((entry) => entry.value));

  for (const step of niceSteps(integers ? 1 : (max - min) / MAX_COLUMNS)) {
    const start = clean(Math.floor(clean(min / step)) * step);
    const size = columnIndex(max, start, step) + 1;
    if (size > MAX_COLUMNS) {
      continue;
    }
    const columns = Array.from({ length: size }, (_, i) => ({
      start: clean(start + i * step),
      count: 0,
    }));
    for (const { value, count } of entries) {
      columns[columnIndex(value, start, step)].count += count;
    }
    return { mode: integers && step === 1 ? "values" : "ranges", step, columns };
  }
  return null;
}
