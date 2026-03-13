import { z } from "zod";

export const plotSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const chapterSchema = z.object({
  id: z.string().min(1),
  plotId: z.string().min(1),
  title: z.string().min(1),
  orderIndex: z.number(),
  metadata: z.record(z.unknown()).optional(),
});

export const actionSchema = z.object({
  id: z.string().min(1),
  plotId: z.string().min(1),
  chapterId: z.string().min(1),
  description: z.string().min(1),
  orderIndex: z.number(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const assetSchema = z.object({
  id: z.string().min(1),
  plotId: z.string().min(1),
  type: z.enum(["character", "prop", "set", "organization", "creature", "vehicle", "other"]),
  name: z.string().min(1),
  description: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const mentionSchema = z.object({
  id: z.string().min(1),
  actionId: z.string().min(1),
  assetId: z.string().min(1),
  mentionType: z.enum(["present", "mentioned", "introduced", "used", "destroyed", "owned", "other"]),
  notes: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const relationSchema = z.object({
  id: z.string().min(1),
  fromActionId: z.string().min(1),
  toActionId: z.string().min(1),
  relationType: z.enum(["causes", "motivates", "reveals", "foreshadows", "resolves", "blocks", "enables", "complicates", "parallel", "follows", "other"]),
  notes: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const threadSchema = z.object({
  id: z.string().min(1),
  plotId: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const threadActionSchema = z.object({
  id: z.string().min(1),
  threadId: z.string().min(1),
  actionId: z.string().min(1),
  metadata: z.record(z.unknown()).optional(),
});

export const characterStateSchema = z.object({
  id: z.string().min(1),
  assetId: z.string().min(1),
  actionId: z.string().min(1),
  belief: z.string().optional(),
  goal: z.string().optional(),
  emotion: z.string().optional(),
  notes: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const plotDatasetSchema = z.object({
  plot: plotSchema,
  chapters: z.array(chapterSchema),
  actions: z.array(actionSchema),
  assets: z.array(assetSchema),
  mentions: z.array(mentionSchema),
  relations: z.array(relationSchema),
  threads: z.array(threadSchema).optional(),
  threadActions: z.array(threadActionSchema).optional(),
  characterStates: z.array(characterStateSchema).optional(),
});

export type PlotDatasetInput = z.input<typeof plotDatasetSchema>;
