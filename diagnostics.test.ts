import type { ID, OrderedAction, PlotDataset, ProtagonistAgencyReport } from "../types.js";
import { includesAny } from "../utils/text.js";

const PROACTIVE_HINTS = ["decides", "chooses", "plans", "attacks", "pursues", "confronts", "steals", "leads"];
const REACTIVE_HINTS = ["is forced", "reacts", "flees", "hides", "discovers", "learns", "is captured", "is betrayed"];

export function calculateProtagonistAgency(
  dataset: PlotDataset,
  orderedActions: OrderedAction[],
  protagonistId: ID
): ProtagonistAgencyReport | null {
  const protagonist = dataset.assets.find((a) => a.id === protagonistId && a.type === "character");
  if (!protagonist) return null;

  const protagonistActionIds = new Set(
    dataset.mentions.filter((m) => m.assetId === protagonistId).map((m) => m.actionId)
  );

  const involvedActions = orderedActions.filter((a) => protagonistActionIds.has(a.id));
  let proactiveCount = 0;
  let reactiveCount = 0;

  for (const action of involvedActions) {
    const text = action.description.toLowerCase();
    if (includesAny(text, PROACTIVE_HINTS)) proactiveCount += 1;
    else if (includesAny(text, REACTIVE_HINTS)) reactiveCount += 1;
    else reactiveCount += 1;
  }

  const total = proactiveCount + reactiveCount;
  const ratio = total === 0 ? 0 : proactiveCount / total;

  return {
    protagonistId,
    protagonistName: protagonist.name,
    proactiveCount,
    reactiveCount,
    ratio,
    actionIds: involvedActions.map((a) => a.id),
  };
}
