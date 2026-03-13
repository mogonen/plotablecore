import { plotDatasetSchema, type PlotDatasetInput } from "../schemas.js";
import { PlotableCore } from "../core/PlotableCore.js";
import type { PlotableCoreOptions } from "../types.js";

export function createCore(input: PlotDatasetInput, options: PlotableCoreOptions = {}) {
  const dataset = plotDatasetSchema.parse(input);
  return new PlotableCore(dataset, options);
}
