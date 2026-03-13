import type { Diagnostic, OrderedAction, PlotDataset } from "../types.js";
import { detectCharacterGaps } from "./characterPresence.js";
import { getAllThreads } from "./threads.js";
import { detectPlotHoles } from "./plotHoles.js";

export interface DiagnosticsOptions {
  characterGapThreshold: number;
}

export function findOrphanActions(dataset: PlotDataset, orderedActions: OrderedAction[]): Diagnostic[] {
  const connected = new Set<string>();
  for (const relation of dataset.relations) {
    connected.add(relation.fromActionId);
    connected.add(relation.toActionId);
  }

  return orderedActions
    .filter((action) => !connected.has(action.id))
    .map((action) => ({
      code: "orphan-action",
      severity: "warning",
      message: `Action "${action.description}" is not connected to any action relation.`,
      relatedActionIds: [action.id],
    }));
}

export function findUnmotivatedActions(dataset: PlotDataset, orderedActions: OrderedAction[]): Diagnostic[] {
  const incoming = new Set(
    dataset.relations
      .filter((r) => ["causes", "motivates", "enables"].includes(r.relationType))
      .map((r) => r.toActionId)
  );

  return orderedActions
    .filter((action, index) => index > 0 && !incoming.has(action.id))
    .map((action) => ({
      code: "unmotivated-action",
      severity: "warning",
      message: `Action "${action.description}" has no incoming cause/motivation/enables relation.`,
      relatedActionIds: [action.id],
    }));
}

export function findCharacterGapDiagnostics(
  dataset: PlotDataset,
  orderedActions: OrderedAction[],
  options: DiagnosticsOptions
): Diagnostic[] {
  return detectCharacterGaps(dataset, orderedActions, options.characterGapThreshold).map((gap) => ({
    code: "character-gap",
    severity: "warning",
    message: `${gap.assetName} disappears for ${gap.gapSize} actions (${gap.fromOrder} → ${gap.toOrder}).`,
    relatedActionIds: [gap.fromActionId, gap.toActionId],
    relatedAssetIds: [gap.assetId],
    metadata: { gapSize: gap.gapSize },
  }));
}

export function findUnresolvedThreads(dataset: PlotDataset, orderedActions: OrderedAction[]): Diagnostic[] {
  const threads = getAllThreads(dataset, orderedActions);
  const resolvedTargets = new Set(dataset.relations.filter((r) => r.relationType === "resolves").map((r) => r.toActionId));

  return threads
    .filter((thread) => !thread.actionIds.some((id) => resolvedTargets.has(id)))
    .map((thread) => ({
      code: "unresolved-thread",
      severity: "warning",
      message: `Thread "${thread.name}" appears unresolved.`,
      relatedActionIds: thread.actionIds,
      metadata: { inferred: thread.inferred },
    }));
}

export function runDiagnostics(
  dataset: PlotDataset,
  orderedActions: OrderedAction[],
  options: DiagnosticsOptions
): Diagnostic[] {
  return [
    ...findOrphanActions(dataset, orderedActions),
    ...findUnmotivatedActions(dataset, orderedActions),
    ...findCharacterGapDiagnostics(dataset, orderedActions, options),
    ...findUnresolvedThreads(dataset, orderedActions),
    ...detectPlotHoles(dataset, orderedActions),
  ];
}
