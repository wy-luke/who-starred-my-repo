import { describe, expect, it } from "vitest";

describe("repoSchema", () => {
  it("validates and normalizes owner/name", async () => {
    const { repoSchema } = await import("@/api/graphql");
    expect(repoSchema.parse(" foo/bar ")).toBe("foo/bar");
    expect(repoSchema.safeParse("foo").success).toBe(false);
  });
});
