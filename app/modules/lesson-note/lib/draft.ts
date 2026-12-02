import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraft = {
  /** Characters that count against the limit: the server trims before saving. */
  length: number;
  limit: number;
  tooLong: boolean;
  /** Matches what is already saved, so saving would change nothing. */
  unchanged: boolean;
  canSave: boolean;
};

export function readDraft(draft: string, savedBody: string): NoteDraft {
  const trimmed = draft.trim();
  const length = trimmed.length;
  const tooLong = length > MAX_NOTE_LENGTH;
  const unchanged = trimmed === savedBody;
  return {
    length,
    limit: MAX_NOTE_LENGTH,
    tooLong,
    unchanged,
    canSave: length > 0 && !tooLong && !unchanged,
  };
}
