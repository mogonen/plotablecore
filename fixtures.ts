import type { ActionImportanceScore, OrderedAction, PlotDataset } from "../types.js";
import { getAllThreads } from "./threads.js";

export function calculateActionImportance(
  dataset: PlotDataset,
  orderedActions: OrderedAction[]
): ActionImportanceScore[] {
  const mentionCounts = new Map<string, number>();
  const indegree = new Map<string, number>();
  const outdegree = new Map<string, number>();
  const threadCounts = new Map<string, number>();
  const threads = getAllThreads(dataset, orderedActions);

  for (const mention of dataset.mentions) {
    mentionCounts.set(mention.actionId, (mentionCounts.get(mention.actionId) ?? 0) + 1);
  }
  for (const relation of dataset.relations) {
    outdegree.set(relation.fromActionId, (outdegree.get(relation.fromActionId) ?? 0) + 1);
    indegree.set(relation.toActionId, (indegree.get(relation.toActionId) ?? 0) + 1);
  }
  for (const thread of threads) {
    for (const actionId of thread.actionIds) {
      threadCounts.set(actionId, (threadCounts.get(actionId) ?? 0) + 1);
    }
  }

  return orderedActions
    .map((action) => {
      const inDeg = indegree.get(action.id) ?? 0;
      const outDeg = outdegree.get(action.id) ?? 0;
      const assetCount = mentionCounts.get(action.id) ?? 0;
      const threadCount = threadCounts.get(action.id) ?? 0;

      const score = inDeg * 2 + outDeg * 2 + assetCount * 0.5 + threadCount * 1.5;

      return {
        actionId: action.id,
        description: action.description,
        score,
        indegree: inDeg,
        outdegree: outDeg,
        assetCount,
        threadCount,
      };
    })
    .sort((a, b) => b.score - a.score);
}
