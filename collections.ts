import type { OrderedAction, PlotableCoreOptions, TensionPoint } from "../types.js";

const DEFAULT_TAG_WEIGHTS: Record<string, number> = {
  conflict: 3,
  reveal: 2,
  decision: 1,
  betrayal: 3,
  death: 4,
  battle: 4,
  climax: 5,
  resolution: 1,
  romance: 1,
  mystery: 2,
};

function movingAverage(values: number[], windowSize: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const slice = values.slice(start, i + 1);
    result.push(slice.reduce((sum, v) => sum + v, 0) / slice.length);
  }
  return result;
}

export function calculateTensionCurve(
  orderedActions: OrderedAction[],
  options: PlotableCoreOptions = {}
): TensionPoint[] {
  const weights = { ...DEFAULT_TAG_WEIGHTS, ...(options.tensionTagWeights ?? {}) };
  const raw = orderedActions.map((action) =>
    (action.tags ?? []).reduce((sum, tag) => sum + (weights[tag] ?? 0), 0)
  );
  const smoothed = movingAverage(raw, options.tensionWindowSize ?? 3);

  return orderedActions.map((action, i) => ({
    actionId: action.id,
    globalOrder: action.globalOrder,
    score: raw[i] ?? 0,
    smoothedScore: smoothed[i] ?? 0,
    tags: action.tags ?? [],
  }));
}
