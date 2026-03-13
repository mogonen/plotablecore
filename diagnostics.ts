import type { Asset, CharacterGap, ID, OrderedAction, PlotDataset } from "../types.js";
import { compact, groupBy } from "../utils/collections.js";

export function getCharacterPresenceTimeline(
  dataset: PlotDataset,
  orderedActions: OrderedAction[],
  assetId: ID
): OrderedAction[] {
  const orderMap = new Map(orderedActions.map((a) => [a.id, a]));
  return compact(
    dataset.mentions.filter((m) => m.assetId === assetId).map((m) => orderMap.get(m.actionId))
  );
}

export function detectCharacterGaps(
  dataset: PlotDataset,
  orderedActions: OrderedAction[],
  threshold: number
): CharacterGap[] {
  const actionMap = new Map(orderedActions.map((a) => [a.id, a]));
  const mentionsByAsset = groupBy(dataset.mentions, (m) => m.assetId);
  const characters = dataset.assets.filter((a) => a.type === "character");
  const gaps: CharacterGap[] = [];

  for (const character of characters) {
    const mentionActions = compact(
      (mentionsByAsset.get(character.id) ?? []).map((m) => actionMap.get(m.actionId))
    ).sort((a, b) => a.globalOrder - b.globalOrder);

    for (let i = 1; i < mentionActions.length; i++) {
      const prev = mentionActions[i - 1]!;
      const next = mentionActions[i]!;
      const gapSize = next.globalOrder - prev.globalOrder;
      if (gapSize > threshold) {
        gaps.push({
          assetId: character.id,
          assetName: character.name,
          fromActionId: prev.id,
          toActionId: next.id,
          fromOrder: prev.globalOrder,
          toOrder: next.globalOrder,
          gapSize,
        });
      }
    }
  }

  return gaps;
}

export function getAssetsMentionedInAction(dataset: PlotDataset, actionId: ID): Asset[] {
  const byId = new Map(dataset.assets.map((asset) => [asset.id, asset]));
  return compact(dataset.mentions.filter((m) => m.actionId === actionId).map((m) => byId.get(m.assetId)));
}
