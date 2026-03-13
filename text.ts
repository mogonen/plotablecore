import type { Diagnostic, OrderedAction, PlotDataset } from "../types.js";

const KNOW_VERBS = ["knows", "realizes", "learns", "understands", "discovers"];

export function detectPropUsedBeforeIntroduction(
  dataset: PlotDataset,
  orderedActions: OrderedAction[]
): Diagnostic[] {
  const orderMap = new Map(orderedActions.map((a) => [a.id, a.globalOrder]));
  const diagnostics: Diagnostic[] = [];

  for (const asset of dataset.assets.filter((a) => a.type === "prop")) {
    const mentions = dataset.mentions
      .filter((m) => m.assetId === asset.id)
      .sort((a, b) => (orderMap.get(a.actionId) ?? 0) - (orderMap.get(b.actionId) ?? 0));

    const firstIntroduction = mentions.find((m) => m.mentionType === "introduced");
    const firstUse = mentions.find((m) => m.mentionType === "used");

    if (firstUse && firstIntroduction) {
      const useOrder = orderMap.get(firstUse.actionId) ?? -1;
      const introOrder = orderMap.get(firstIntroduction.actionId) ?? -1;
      if (useOrder < introOrder) {
        diagnostics.push({
          code: "prop-used-before-introduction",
          severity: "warning",
          message: `Prop "${asset.name}" is used before it is introduced.`,
          relatedActionIds: [firstUse.actionId, firstIntroduction.actionId],
          relatedAssetIds: [asset.id],
        });
      }
    }
  }

  return diagnostics;
}

export function detectKnowledgeWithoutReveal(
  dataset: PlotDataset,
  orderedActions: OrderedAction[]
): Diagnostic[] {
  const orderMap = new Map(orderedActions.map((a) => [a.id, a.globalOrder]));
  const revealTargets = new Set(dataset.relations.filter((r) => r.relationType === "reveals").map((r) => r.toActionId));

  return orderedActions
    .filter((a) => KNOW_VERBS.some((verb) => a.description.toLowerCase().includes(verb)))
    .filter((a) => !revealTargets.has(a.id))
    .map((a) => ({
      code: "knowledge-without-reveal",
      severity: "info",
      message: `Action "${a.description}" may involve knowledge without an explicit reveal relation.`,
      relatedActionIds: [a.id],
      metadata: { order: orderMap.get(a.id) ?? -1 },
    }));
}

export function detectPlotHoles(dataset: PlotDataset, orderedActions: OrderedAction[]): Diagnostic[] {
  return [
    ...detectPropUsedBeforeIntroduction(dataset, orderedActions),
    ...detectKnowledgeWithoutReveal(dataset, orderedActions),
  ];
}
