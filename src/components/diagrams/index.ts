import type { DiagramName } from '../../content/diagram-names';
import QuizNexus from './QuizNexus.astro';
import Syncem from './Syncem.astro';
import Colorization from './Colorization.astro';
import SpotFinder from './SpotFinder.astro';

/** Diagram name (as used in a project's `diagram` field) → component. */
export const diagrams: Record<DiagramName, typeof QuizNexus> = { QuizNexus, Syncem, Colorization, SpotFinder };
