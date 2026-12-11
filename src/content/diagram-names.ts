/** Names of the diagram components in src/components/diagrams/. Used by the schema, Keystatic and the registry. */
export const DIAGRAM_NAMES = ['QuizNexus', 'Syncem', 'Colorization', 'SpotFinder'] as const;
export type DiagramName = (typeof DIAGRAM_NAMES)[number];
