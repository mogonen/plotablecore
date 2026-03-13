import type { CharacterArcSummary, PlotDataset } from "../types.js";
import { groupBy, unique } from "../utils/collections.js";

export function getCharacterArcSummaries(dataset: PlotDataset): CharacterArcSummary[] {
  const states = dataset.characterStates ?? [];
  const byCharacter = groupBy(states, (s) => s.assetId);
  const assetsById = new Map(dataset.assets.map((a) => [a.id, a]));

  const results: CharacterArcSummary[] = [];

  for (const [assetId, entries] of byCharacter.entries()) {
    const asset = assetsById.get(assetId);
    if (!asset || asset.type !== "character") continue;

    const beliefs = unique(entries.map((e) => e.belief).filter((v): v is string => Boolean(v)));
    const goals = unique(entries.map((e) => e.goal).filter((v): v is string => Boolean(v)));
    const emotions = unique(entries.map((e) => e.emotion).filter((v): v is string => Boolean(v)));

    const turningPointActionIds = unique(
      entries
        .slice(1)
        .filter((entry, i) => {
          const prev = entries[i];
          return prev?.belief !== entry.belief || prev?.goal !== entry.goal || prev?.emotion !== entry.emotion;
        })
        .map((e) => e.actionId)
    );

    results.push({
      assetId,
      assetName: asset.name,
      beliefs,
      goals,
      emotions,
      turningPointActionIds,
    });
  }

  return results;
}
