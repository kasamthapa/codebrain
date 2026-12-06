export interface Citation {
  path: string;
  start?: number;
  end?: number;
}

// Source extensions only, so inline code like `console.log` is not read as a file.
// shortcut: a bare `res.json` still reads as a file, upgrade by checking the repo's file list.
const FILE_EXT =
  /\.(?:[cm]?[jt]sx?|json|mdx?|s?css|html|py|go|rs|java|kt|rb|php|cs|cpp|c|h|sql|ya?ml|toml|sh|prisma)$/i;
const CITATION = /^([\w@.()[\]\-/]+?)(?::(\d+)(?:[-–](\d+))?)?$/;
const REPO = /^https?:\/\/(?:www\.)?github\.com\/([^/\s]+)\/([^/\s?#]+)/i;

export const parseCitation = (text: string): Citation | null => {
  const m = CITATION.exec(text.trim());
  if (!m) return null;
  const path = m[1].replace(/^\.?\//, "");
  if (!path.includes("/") && !FILE_EXT.test(path)) return null;
  return {
    path,
    start: m[2] ? Number(m[2]) : undefined,
    end: m[3] ? Number(m[3]) : undefined,
  };
};

export const githubLink = (
  repoUrl: string,
  path: string,
  start?: number,
  end?: number,
): string | null => {
  const m = REPO.exec(repoUrl.trim());
  if (!m) return null;
  const base = `https://github.com/${m[1]}/${m[2].replace(/\.git$/i, "")}`;
  const file = path.split("/").map(encodeURIComponent).join("/");
  const hash = start
    ? end && end !== start
      ? `#L${start}-L${end}`
      : `#L${start}`
    : "";
  return `${base}/blob/HEAD/${file}${hash}`;
};

export const extractCitations = (markdown: string): Citation[] => {
  const seen = new Set<string>();
  const found: Citation[] = [];
  const inline = markdown.replace(/```[\s\S]*?```/g, "");
  for (const m of inline.matchAll(/`([^`\n]+)`/g)) {
    const c = parseCitation(m[1]);
    if (!c) continue;
    const key = `${c.path}:${c.start ?? ""}-${c.end ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    found.push(c);
  }
  return found;
};
