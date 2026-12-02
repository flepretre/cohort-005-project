import { describe, it, expect } from "vitest";
import { describeNoteDraft } from "../index";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

describe("describeNoteDraft", () => {
  it("cannot save an empty box", () => {
    const draft = describeNoteDraft("", null);
    expect(draft).toEqual({
      length: 0,
      limit: MAX_NOTE_LENGTH,
      tooLong: false,
      unchanged: true,
      canSave: false,
    });
  });

  it("cannot save a box of only whitespace", () => {
    expect(describeNoteDraft("   \n ", null).canSave).toBe(false);
  });

  it("cannot save a cleared note, because the server refuses an empty one", () => {
    const draft = describeNoteDraft("  ", "Something I wrote earlier");
    expect(draft.unchanged).toBe(false);
    expect(draft.canSave).toBe(false);
  });

  it("can save a new note", () => {
    const draft = describeNoteDraft(
      "Generics are like function arguments",
      null
    );
    expect(draft.canSave).toBe(true);
    expect(draft.length).toBe(36);
  });

  it("counts the trimmed text, as the server does", () => {
    expect(describeNoteDraft("  abc  ", undefined).length).toBe(3);
  });

  it("cannot save a note that matches the saved one", () => {
    const draft = describeNoteDraft(" Same text\n", "Same text");
    expect(draft.unchanged).toBe(true);
    expect(draft.canSave).toBe(false);
  });

  it("can save an edit to the saved note", () => {
    const draft = describeNoteDraft("Edited text", "Same text");
    expect(draft.unchanged).toBe(false);
    expect(draft.canSave).toBe(true);
  });

  it("accepts a note exactly at the limit", () => {
    const draft = describeNoteDraft("a".repeat(MAX_NOTE_LENGTH), null);
    expect(draft.tooLong).toBe(false);
    expect(draft.canSave).toBe(true);
  });

  it("refuses a note one character over the limit", () => {
    const draft = describeNoteDraft("a".repeat(MAX_NOTE_LENGTH + 1), null);
    expect(draft.tooLong).toBe(true);
    expect(draft.canSave).toBe(false);
  });
});
