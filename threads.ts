import type { PlotDataset } from "../types.js";

export function cloneDataset(dataset: PlotDataset): PlotDataset {
  return structuredClone(dataset);
}
