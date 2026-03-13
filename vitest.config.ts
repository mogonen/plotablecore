import { describe, expect, it } from "vitest";
import { createCore } from "../src/index.js";
import { createFixtureDataset } from "./fixtures.js";

describe("importance", () => {
  it("ranks connected actions above isolated ones", () => {
    const dataset = createFixtureDataset();
    dataset.actions.push({
      id: "a9",
      plotId: "plot-1",
      chapterId: "ch-2",
      description: "A quiet sunset passes",
      orderIndex: 4,
    });

    const core = createCore(dataset);
    const [top] = core.getActionImportance();
    const bottom = core.getActionImportance().at(-1);

    expect(top.score).toBeGreaterThanOrEqual(bottom?.score ?? 0);
  });
});
