import type { PlotableCoreOptions } from "../types.js";

export const DEFAULT_CORE_OPTIONS: Required<PlotableCoreOptions> = {
  characterGapThreshold: 8,
  tensionWindowSize: 3,
  tensionTagWeights: {},
  protagonistId: "",
};

export function resolveCoreOptions(options: PlotableCoreOptions = {}): Required<PlotableCoreOptions> {
  return {
    ...DEFAULT_CORE_OPTIONS,
    ...options,
    tensionTagWeights: {
      ...DEFAULT_CORE_OPTIONS.tensionTagWeights,
      ...(options.tensionTagWeights ?? {}),
    },
  };
}
