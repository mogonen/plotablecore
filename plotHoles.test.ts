import type { OrderedAction, SceneFunctionResult } from "../types.js";
import { includesAny } from "../utils/text.js";

export function classifySceneFunctions(orderedActions: OrderedAction[]): SceneFunctionResult[] {
  return orderedActions.map((action) => {
    const text = action.description.toLowerCase();
    const tags = action.tags ?? [];

    let sceneFunction: SceneFunctionResult["sceneFunction"] = "transition";

    if (tags.includes("climax") || includesAny(text, ["final confrontation", "climax"])) {
      sceneFunction = "climax";
    } else if (tags.includes("resolution") || includesAny(text, ["returns", "reconciles", "aftermath"])) {
      sceneFunction = "resolution";
    } else if (tags.includes("conflict") || includesAny(text, ["fights", "betrays", "steals", "argues", "attacks"])) {
      sceneFunction = "conflict";
    } else if (tags.includes("reveal") || includesAny(text, ["reveals", "discovers", "learns", "uncovers"])) {
      sceneFunction = "reveal";
    } else if (tags.includes("decision") || includesAny(text, ["decides", "chooses", "plans", "commits"])) {
      sceneFunction = "decision";
    } else if (includesAny(text, ["arrives", "meets", "introduces", "sets out"])) {
      sceneFunction = "setup";
    }

    return {
      actionId: action.id,
      description: action.description,
      sceneFunction,
    };
  });
}
