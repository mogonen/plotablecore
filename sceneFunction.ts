import type {
  ActionMention,
  ActionRelation,
  Asset,
  ID,
  OrderedAction,
  PlotDataset,
} from "../types.js";
import { groupBy, indexBy } from "../utils/collections.js";

export interface CoreIndexes {
  actionsById: Map<ID, OrderedAction>;
  assetsById: Map<ID, Asset>;
  mentionsByActionId: Map<ID, ActionMention[]>;
  mentionsByAssetId: Map<ID, ActionMention[]>;
  relationsByFromActionId: Map<ID, ActionRelation[]>;
  relationsByToActionId: Map<ID, ActionRelation[]>;
}

export function buildIndexes(dataset: PlotDataset, orderedActions: OrderedAction[]): CoreIndexes {
  return {
    actionsById: indexBy(orderedActions, (a) => a.id),
    assetsById: indexBy(dataset.assets, (a) => a.id),
    mentionsByActionId: groupBy(dataset.mentions, (m) => m.actionId),
    mentionsByAssetId: groupBy(dataset.mentions, (m) => m.assetId),
    relationsByFromActionId: groupBy(dataset.relations, (r) => r.fromActionId),
    relationsByToActionId: groupBy(dataset.relations, (r) => r.toActionId),
  };
}
