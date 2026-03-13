import { describe, expect, it } from "vitest";
import { createCore } from "../src/index.js";
import { createFixtureDataset } from "./fixtures.js";

describe("plot holes", () => {
  it("detects knowledge without reveal as an informational signal", () => {
    const dataset = createFixtureDataset();
    dataset.actions.push({
      id: "a5",
      plotId: "plot-1",
      chapterId: "ch-2",
      description: "Mara realizes Victor lied to her",
      orderIndex: 3,
    });

    const core = createCore(dataset);
    const diagnostics = core.runDiagnostics();
    expect(diagnostics.some((d) => d.code === "knowledge-without-reveal")).toBe(true);
  });
});
