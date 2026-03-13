export type ID = string;

export type AssetType =
  | "character"
  | "prop"
  | "set"
  | "organization"
  | "creature"
  | "vehicle"
  | "other";

export type MentionType =
  | "present"
  | "mentioned"
  | "introduced"
  | "used"
  | "destroyed"
  | "owned"
  | "other";

export type RelationType =
  | "causes"
  | "motivates"
  | "reveals"
  | "foreshadows"
  | "resolves"
  | "blocks"
  | "enables"
  | "complicates"
  | "parallel"
  | "follows"
  | "other";

export type DiagnosticSeverity = "info" | "warning" | "error";

export interface Plot {
  id: ID;
  title: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface Chapter {
  id: ID;
  plotId: ID;
  title: string;
  orderIndex: number;
  metadata?: Record<string, unknown>;
}

export interface Action {
  id: ID;
  plotId: ID;
  chapterId: ID;
  description: string;
  orderIndex: number;
  notes?: string;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

export interface Asset {
  id: ID;
  plotId: ID;
  type: AssetType;
  name: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface ActionMention {
  id: ID;
  actionId: ID;
  assetId: ID;
  mentionType: MentionType;
  notes?: string;
  metadata?: Record<string, unknown>;
}

export interface ActionRelation {
  id: ID;
  fromActionId: ID;
  toActionId: ID;
  relationType: RelationType;
  notes?: string;
  metadata?: Record<string, unknown>;
}

export interface Thread {
  id: ID;
  plotId: ID;
  name: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface ThreadAction {
  id: ID;
  threadId: ID;
  actionId: ID;
  metadata?: Record<string, unknown>;
}

export interface CharacterState {
  id: ID;
  assetId: ID;
  actionId: ID;
  belief?: string;
  goal?: string;
  emotion?: string;
  notes?: string;
  metadata?: Record<string, unknown>;
}

export interface PlotDataset {
  plot: Plot;
  chapters: Chapter[];
  actions: Action[];
  assets: Asset[];
  mentions: ActionMention[];
  relations: ActionRelation[];
  threads?: Thread[];
  threadActions?: ThreadAction[];
  characterStates?: CharacterState[];
}

export interface OrderedAction extends Action {
  globalOrder: number;
  chapterOrder: number;
}

export interface GraphActionNode {
  kind: "action";
  id: ID;
  action: OrderedAction;
}

export interface GraphAssetNode {
  kind: "asset";
  id: ID;
  asset: Asset;
}

export type GraphNode = GraphActionNode | GraphAssetNode;

export interface GraphEdge {
  id: ID;
  from: ID;
  to: ID;
  kind: "mention" | "relation";
  relationType?: RelationType;
  mentionType?: MentionType;
  raw: ActionMention | ActionRelation;
}

export interface Diagnostic {
  code: string;
  severity: DiagnosticSeverity;
  message: string;
  relatedActionIds?: ID[];
  relatedAssetIds?: ID[];
  metadata?: Record<string, unknown>;
}

export interface CharacterGap {
  assetId: ID;
  assetName: string;
  fromActionId: ID;
  toActionId: ID;
  fromOrder: number;
  toOrder: number;
  gapSize: number;
}

export interface ThreadChain {
  name: string;
  actionIds: ID[];
  inferred: boolean;
}

export interface TensionPoint {
  actionId: ID;
  globalOrder: number;
  score: number;
  smoothedScore: number;
  tags: string[];
}

export interface CharacterArcSummary {
  assetId: ID;
  assetName: string;
  beliefs: string[];
  goals: string[];
  emotions: string[];
  turningPointActionIds: ID[];
}

export interface ActionImportanceScore {
  actionId: ID;
  description: string;
  score: number;
  indegree: number;
  outdegree: number;
  assetCount: number;
  threadCount: number;
}

export interface ProtagonistAgencyReport {
  protagonistId: ID;
  protagonistName: string;
  proactiveCount: number;
  reactiveCount: number;
  ratio: number;
  actionIds: ID[];
}

export type SceneFunction =
  | "setup"
  | "conflict"
  | "decision"
  | "reveal"
  | "climax"
  | "resolution"
  | "transition";

export interface SceneFunctionResult {
  actionId: ID;
  description: string;
  sceneFunction: SceneFunction;
}

export interface AnalyzerResult<T = unknown> {
  key: string;
  value: T;
}

export interface AnalyzerContext {
  dataset: PlotDataset;
  orderedActions: OrderedAction[];
}

export interface Analyzer<T = unknown> {
  key: string;
  run(core: PlotableCoreLike, context: AnalyzerContext): T;
}

export interface PlotableCoreLike {
  getDataset(): PlotDataset;
  getOrderedActions(): OrderedAction[];
  getActionsForAsset(assetId: ID): OrderedAction[];
}

export interface PlotableCoreOptions {
  characterGapThreshold?: number;
  tensionWindowSize?: number;
  tensionTagWeights?: Record<string, number>;
  protagonistId?: ID;
}
