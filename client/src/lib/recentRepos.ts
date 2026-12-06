const KEY = "codebrain:recentRepos";
const MAX = 5;

export const getRecentRepos = (): string[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((u): u is string => typeof u === "string").slice(0, MAX);
  } catch {
    return [];
  }
};

export const addRecentRepo = (url: string) => {
  const clean = url.trim();
  if (!clean) return;
  try {
    const next = [clean, ...getRecentRepos().filter((u) => u !== clean)];
    localStorage.setItem(KEY, JSON.stringify(next.slice(0, MAX)));
  } catch {
    // storage blocked or full: recent repos are a convenience, so skip silently
  }
};
