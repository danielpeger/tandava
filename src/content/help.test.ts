import { describe, expect, it } from "vitest";
import enHelp from "../../public/locales/en/help.json";
import { HELP_META } from "./help";

describe("help locales", () => {
  it("has English copy for every metadata id", () => {
    for (const meta of HELP_META) {
      const copy = enHelp.entries[meta.id as keyof typeof enHelp.entries];
      expect(copy?.question, meta.id).toBeTruthy();
      expect(copy?.answer, meta.id).toBeTruthy();
    }
  });
});