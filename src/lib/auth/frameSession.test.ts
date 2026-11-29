import { describe, expect, it } from "vitest";
import { isFramedWindow, supabaseAuthOptions } from "./frameSession";

describe("isFramedWindow", () => {
  it("is false for the top document", () => {
    const win = {};
    expect(isFramedWindow({ self: win, top: win })).toBe(false);
  });

  it("is true when this document is not the top window", () => {
    expect(isFramedWindow({ self: {}, top: {} })).toBe(true);
  });

  it("is true when the parent refuses the top read", () => {
    expect(isFramedWindow({
      self: {},
      get top(): unknown {
        throw new Error("cross-origin");
      },
    })).toBe(true);
  });
});

describe("supabaseAuthOptions", () => {
  it("keeps the session on the top document", () => {
    expect(supabaseAuthOptions(false)).toEqual({
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    });
  });

  it("does not read or announce the parent's session from a frame", () => {
    expect(supabaseAuthOptions(true)).toEqual({
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    });
  });
});
