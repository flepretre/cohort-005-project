import { readDraft, type NoteDraft } from "./lib/draft";

export type { NoteDraft };

/**
 * What the Lesson Note editor shows for the text in its box: the character
 * count against the limit, and whether Save would do anything.
 */
export function describeNoteDraft(
  draft: string,
  savedBody: string | null | undefined
): NoteDraft {
  return readDraft(draft, savedBody ?? "");
}
