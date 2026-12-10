import { ApiError } from "./ApiError";

const GITHUB_REPO =
  /^(?:(?:https?:\/\/)?(?:www\.)?github\.com[/:]|git@github\.com:)([a-z0-9-]+)\/([a-z0-9._-]+?)(?:\.git)?(?:\/.*)?$/;

export function normalizeRepoUrl(input: string): string {
  const s = String(input ?? "")
    .trim()
    .toLowerCase()
    .replace(/[?#].*$/, "");
  const m = GITHUB_REPO.exec(s);
  if (!m)
    throw new ApiError(
      400,
      "Enter a GitHub repo link like https://github.com/owner/repo",
    );
  return `https://github.com/${m[1]}/${m[2]}`;
}
