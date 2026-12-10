import { describe, test, expect } from "vitest";
import { normalizeRepoUrl } from "../utils/normalizeRepoUrl";

const KEY = "https://github.com/owner/repo";

describe("normalizeRepoUrl", () => {
  test.each([
    "https://github.com/owner/repo",
    "http://github.com/owner/repo",
    "github.com/owner/repo",
    "https://www.github.com/owner/repo",
    "www.github.com/owner/repo",
    "https://github.com/owner/repo/",
    "https://github.com/owner/repo.git",
    "https://github.com/owner/repo/tree/main/server",
    "https://github.com/owner/repo/blob/main/a.ts",
    "https://github.com/owner/repo?tab=readme",
    "https://github.com/owner/repo#readme",
    "git@github.com:owner/repo.git",
    "git@github.com:owner/repo",
    "  https://github.com/owner/repo  ",
  ])("maps %s to the same key", (input) => {
    expect(normalizeRepoUrl(input)).toBe(KEY);
  });

  test("lowercases", () => {
    expect(normalizeRepoUrl("https://GitHub.com/Owner/Repo")).toBe(KEY);
  });

  test("keeps dots and underscores in repo names", () => {
    expect(normalizeRepoUrl("github.com/o/my_repo.js")).toBe(
      "https://github.com/o/my_repo.js",
    );
  });

  test.each(["https://gitlab.com/owner/repo", "github.com/owner", ""])(
    "throws 400 for %j",
    (input) => {
      expect(() => normalizeRepoUrl(input)).toThrow(
        expect.objectContaining({ statusCode: 400 }),
      );
    },
  );
});
