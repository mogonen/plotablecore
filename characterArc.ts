import type {
  ActionImportanceScore,
  Asset,
  CharacterArcSummary,
  Diagnostic,
  ID,
  OrderedAction,
  PlotDataset,
  PlotableCoreOptions,
  ProtagonistAgencyReport,
  SceneFunctionResult,
  TensionPoint,
  ThreadChain,
} from "../types.js";
import { buildOrderedActions } from "../utils/ordering.js";
import { buildStoryGraph } from "../graph/buildGraph.js";
import { buildIndexes } from "../graph/indexes.js";
import { AnalyzerRegistry } from "./AnalyzerRegistry.js";
import { resolveCoreOptions } from "./CoreConfig.js";
import { cloneDataset } from "./CoreSnapshot.js";
import { detectCharacterGaps, getAssetsMentionedInAction, getCharacterPresenceTimeline } from "../analysis/characterPresence.js";
import { runDiagnostics } from "../analysis/diagnostics.js";
import { getAllThreads } from "../analysis/threads.js";
import { calculateTensionCurve } from "../analysis/tension.js";
import { getCharacterArcSummaries } from "../analysis/characterArc.js";
import { calculateActionImportance } from "../analysis/importance.js";
import { calculateProtagonistAgency } from "../analysis/protagonistAgency.js";
import { classifySceneFunctions } from "../analysis/sceneFunction.js";

export class PlotableCore {
  private readonly dataset: PlotDataset;
  private readonly options: Required<PlotableCoreOptions>;
  private readonly orderedActions: OrderedAction[];
  private readonly graph;
  private readonly indexes;
  readonly analyzers = new AnalyzerRegistry();

  constructor(dataset: PlotDataset, options: PlotableCoreOptions = {}) {
    this.dataset = cloneDataset(dataset);
    this.options = resolveCoreOptions(options);
    this.orderedActions = buildOrderedActions(this.dataset.chapters, this.dataset.actions);
    this.graph = buildStoryGraph(this.dataset, this.orderedActions);
    this.indexes = buildIndexes(this.dataset, this.orderedActions);
  }

  getDataset(): PlotDataset {
    return cloneDataset(this.dataset);
  }

  getOptions(): Required<PlotableCoreOptions> {
    return { ...this.options, tensionTagWeights: { ...this.options.tensionTagWeights } };
  }

  getOrderedActions(): OrderedAction[] {
    return [...this.orderedActions];
  }

  getGraph() {
    return this.graph;
  }

  getActionById(id: ID): OrderedAction | undefined {
    return this.indexes.actionsById.get(id);
  }

  getAssetById(id: ID): Asset | undefined {
    return this.indexes.assetsById.get(id);
  }

  getAssetsMentionedInAction(actionId: ID): Asset[] {
    return getAssetsMentionedInAction(this.dataset, actionId);
  }

  getActionsForAsset(assetId: ID): OrderedAction[] {
    return (this.indexes.mentionsByAssetId.get(assetId) ?? [])
      .map((mention) => this.indexes.actionsById.get(mention.actionId))
      .filter((action): action is OrderedAction => Boolean(action))
      .sort((a, b) => a.globalOrder - b.globalOrder);
  }

  getCharacterTimeline(characterId: ID): OrderedAction[] {
    return getCharacterPresenceTimeline(this.dataset, this.orderedActions, characterId);
  }

  getCharacterGaps() {
    return detectCharacterGaps(this.dataset, this.orderedActions, this.options.characterGapThreshold);
  }

  getThreads(): ThreadChain[] {
    return getAllThreads(this.dataset, this.orderedActions);
  }

  getTensionCurve(): TensionPoint[] {
    return calculateTensionCurve(this.orderedActions, this.options);
  }

  getCharacterArcs(): CharacterArcSummary[] {
    return getCharacterArcSummaries(this.dataset);
  }

  getActionImportance(): ActionImportanceScore[] {
    return calculateActionImportance(this.dataset, this.orderedActions);
  }

  getSceneFunctions(): SceneFunctionResult[] {
    return classifySceneFunctions(this.orderedActions);
  }

  getProtagonistAgency(): ProtagonistAgencyReport | null {
    if (!this.options.protagonistId) return null;
    return calculateProtagonistAgency(this.dataset, this.orderedActions, this.options.protagonistId);
  }

  runDiagnostics(): Diagnostic[] {
    return runDiagnostics(this.dataset, this.orderedActions, {
      characterGapThreshold: this.options.characterGapThreshold,
    });
  }

  runAnalyzers() {
    return this.analyzers.runAll(this, {
      dataset: this.dataset,
      orderedActions: this.orderedActions,
    });
  }
}
