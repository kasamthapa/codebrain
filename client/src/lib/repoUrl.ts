const NAME = /^[A-Za-z0-9._-]+$/;

// "github.com/o/r/", "o/r", "https://github.com/o/r.git", ".../tree/main/src" -> "https://github.com/o/r"
// Anything else (other hosts, one word, empty) -> null.
export const normalizeRepoUrl = (input: string): string | null => {
  let s = input.trim().replace(/[?#].*$/, "");
  const hadScheme = /^https?:\/\//i.test(s);
  s = s.replace(/^https?:\/\//i, "").replace(/^www\./i, "");
  const onGithub = /^github\.com\//i.test(s);
  if (onGithub) s = s.slice("github.com/".length);
  else if (hadScheme || s.toLowerCase() === "github.com") return null;

  const [owner, repoRaw, ...rest] = s.split("/").filter(Boolean);
  // a bare "o/r" has no extra path; extra path is only allowed after github.com/
  if (!onGithub && rest.length > 0) return null;
  const repo = repoRaw?.replace(/\.git$/i, "");
  if (!owner || !repo || !NAME.test(owner) || !NAME.test(repo)) return null;
  if (/^\.+$/.test(owner) || /^\.+$/.test(repo)) return null;
  return `https://github.com/${owner}/${repo}`;
};
