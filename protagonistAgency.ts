import { StoryGraph } from "./StoryGraph.js";
import type { GraphEdge, OrderedAction, PlotDataset } from "../types.js";

export function buildStoryGraph(dataset: PlotDataset, orderedActions: OrderedAction[]): StoryGraph {
  const graph = new StoryGraph();

  for (const action of orderedActions) graph.addActionNode(action);
  for (const asset of dataset.assets) graph.addAssetNode(asset);

  for (const mention of dataset.mentions) {
    const edge: GraphEdge = {
      id: mention.id,
      from: mention.actionId,
      to: mention.assetId,
      kind: "mention",
      mentionType: mention.mentionType,
      raw: mention,
    };
    graph.addEdge(edge);
  }

  for (const relation of dataset.relations) {
    const edge: GraphEdge = {
      id: relation.id,
      from: relation.fromActionId,
      to: relation.toActionId,
      kind: "relation",
      relationType: relation.relationType,
      raw: relation,
    };
    graph.addEdge(edge);
  }

  return graph;
}
