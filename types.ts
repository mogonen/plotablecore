import { createCore } from "../src/index.js";
import { createFixtureDataset } from "../test/fixtures.js";

const core = createCore(createFixtureDataset(), {
  characterGapThreshold: 1,
  tensionWindowSize: 2,
  protagonistId: "c1",
});

console.log("Ordered actions:", core.getOrderedActions().map((a) => [a.id, a.description]));
console.log("Threads:", core.getThreads());
console.log("Tension:", core.getTensionCurve());
console.log("Arcs:", core.getCharacterArcs());
console.log("Importance:", core.getActionImportance());
console.log("Scene functions:", core.getSceneFunctions());
console.log("Agency:", core.getProtagonistAgency());
console.log("Diagnostics:", core.runDiagnostics());
