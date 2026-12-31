/**
 * Collages drawn for one story (src/editions/collage.ts). Nothing here for a new story? It still moves: its number goes on
 * paper strips, or its headline is cut out of the paper. To add one: draw the scene, name it here by the story's id.
 */
import type { StoryScene } from "@/editions/collage";

export const STORY_SCENES: Record<string, StoryScene> = {
  "1gs5g9c": "satellites", // SpaceX, up to 1 million satellites
  "1r8uit8": "wheels", // robot makers swap legs for wheels
  "17ga4vk": "lawyer", // AI-written complaints overwhelm UK tribunals
};
