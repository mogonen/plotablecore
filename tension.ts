import type { Analyzer, AnalyzerContext, AnalyzerResult, PlotableCoreLike } from "../types.js";

export class AnalyzerRegistry {
  private readonly analyzers = new Map<string, Analyzer>();

  register<T>(analyzer: Analyzer<T>): void {
    this.analyzers.set(analyzer.key, analyzer);
  }

  get(key: string): Analyzer | undefined {
    return this.analyzers.get(key);
  }

  runAll(core: PlotableCoreLike, context: AnalyzerContext): AnalyzerResult[] {
    const results: AnalyzerResult[] = [];
    for (const analyzer of this.analyzers.values()) {
      results.push({
        key: analyzer.key,
        value: analyzer.run(core, context),
      });
    }
    return results;
  }
}
