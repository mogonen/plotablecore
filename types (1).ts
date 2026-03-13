import type { ID, OrderedAction, PlotDataset, ThreadChain } from "../types.js";

function orderActionIds(actionIds: ID[], orderedActions: OrderedAction[]): ID[] {
  const orderMap = new Map(orderedActions.map((a) => [a.id, a.globalOrder]));
  return [...actionIds].sort((a, b) => (orderMap.get(a) ?? 0) - (orderMap.get(b) ?? 0));
}

export function getExplicitThreads(dataset: PlotDataset, orderedActions: OrderedAction[]): ThreadChain[] {
  const threads = dataset.threads ?? [];
  const threadActions = dataset.threadActions ?? [];

  return threads.map((thread) => ({
    name: thread.name,
    actionIds: orderActionIds(
      threadActions.filter((ta) => ta.threadId === thread.id).map((ta) => ta.actionId),
      orderedActions
    ),
    inferred: false,
  }));
}

export function inferThreadsFromRelations(dataset: PlotDataset, orderedActions: OrderedAction[]): ThreadChain[] {
  const outgoing = new Map<ID, ID[]>();
  const orderMap = new Map(orderedActions.map((a) => [a.id, a.globalOrder]));
  const visited = new Set<ID>();

  for (const relation of dataset.relations) {
    const arr = outgoing.get(relation.fromActionId);
    if (arr) arr.push(relation.toActionId);
    else outgoing.set(relation.fromActionId, [relation.toActionId]);
  }

  const chains: ThreadChain[] = [];

  for (const action of orderedActions) {
    if (visited.has(action.id)) continue;

    const chain: ID[] = [];
    let current: ID | undefined = action.id;

    while (current && !visited.has(current)) {
      visited.add(current);
      chain.push(current);
      const next = (outgoing.get(current) ?? []).sort(
        (a, b) => (orderMap.get(a) ?? 0) - (orderMap.get(b) ?? 0)
      )[0];
      current = next;
    }

    if (chain.length >= 3) {
      chains.push({
        name: `Inferred Thread ${chains.length + 1}`,
        actionIds: chain,
        inferred: true,
      });
    }
  }

  return chains;
}

export function getAllThreads(dataset: PlotDataset, orderedActions: OrderedAction[]): ThreadChain[] {
  return [...getExplicitThreads(dataset, orderedActions), ...inferThreadsFromRelations(dataset, orderedActions)];
}
