import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { indexRepo } from "../api/indexRepo.api";
import { normalizeRepoUrl } from "../lib/repoUrl";
import { addRecentRepo, getRecentRepos } from "../lib/recentRepos";
import Doodle from "./Doodle";
import SketchButton from "./SketchButton";
import StickyNote from "./StickyNote";

// The repo input: a clean, solid search-style bar. Owns its own form state, submit and error.
export default function RepoBar({
  tryUrl,
  pulseAt,
}: {
  tryUrl: string;
  pulseAt?: number; // ms: one soft ring pulse around the bar, started by a parent Sequence
}) {
  const [value, setValue] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [recent] = useState(getRecentRepos);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const id = useId();
  const helperId = `${id}-helper`;

  // live seconds counter while indexing
  useEffect(() => {
    if (!isSubmitting) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [isSubmitting]);

  const normalized = normalizeRepoUrl(value);
  const slug = normalized?.replace("https://github.com/", "");
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");
    if (!normalized) {
      setInvalid(true);
      return;
    }
    setStartedAt(Date.now());
    setNow(Date.now());
    setIsSubmitting(true);
    try {
      const response = await indexRepo(normalized);
      addRecentRepo(normalized);
      navigate("/chat", {
        state: { repoUrl: normalized, indexMessage: response.message },
        viewTransition: true,
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  function fill(url: string) {
    setValue(url);
    setInvalid(false);
    inputRef.current?.focus();
  }

  let helper;
  if (isSubmitting) {
    helper = (
      <>
        <span className="font-semibold text-ink">
          Reading {slug}… <span aria-hidden="true">{seconds}s</span>
        </span>
        <span className="block text-pencil">
          Bigger repos can take a minute.
        </span>
      </>
    );
  } else if (invalid) {
    helper = (
      <span className="font-semibold text-rose-ink">
        That doesn't look like a GitHub repo link. Try something like
        github.com/owner/repo.
      </span>
    );
  } else if (slug) {
    helper = (
      <span
        key="valid"
        className="anim play a-pop inline-block font-semibold text-leaf"
      >
        ✓ Ready to read {slug}
      </span>
    );
  } else {
    helper = (
      <>
        Any public repo works.{" "}
        <button
          type="button"
          onClick={() => fill(tryUrl)}
          className="focus-ring font-semibold text-leaf underline underline-offset-2"
        >
          Try it on CodeBrain itself
        </button>
      </>
    );
  }

  return (
    <div className="text-left">
      <form onSubmit={handleSubmit} noValidate>
        <label
          htmlFor={id}
          className="block font-sans text-base font-semibold text-ink"
        >
          <span aria-hidden="true" className="mr-2 font-mono text-leaf">
            →
          </span>
          Start here: paste a GitHub repo link
        </label>
        <div className="relative mt-3">
          <div className="relative flex h-14 items-center gap-3 rounded-2xl border-2 border-ink bg-card px-4 shadow-[4px_4px_0_theme(colors.ink)] focus-within:border-leaf transition-[border-color,box-shadow] duration-[var(--t-fast)] ease-[var(--ease-film)] focus-within:ring-4 focus-within:ring-leaf/20 sm:h-16 sm:pr-56">
            {pulseAt !== undefined && (
              <span
                aria-hidden="true"
                className="anim a-pulse pointer-events-none absolute inset-0 rounded-2xl shadow-[0_0_0_6px_theme(colors.leaf)]"
                style={{ "--d": `${pulseAt}ms` } as React.CSSProperties}
              />
            )}
            <Doodle
              kind="github"
              className="h-[22px] w-[22px] shrink-0 text-ink"
            />
            <input
              id={id}
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setInvalid(false);
              }}
              placeholder="github.com/owner/repo"
              disabled={isSubmitting}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              aria-describedby={helperId}
              className="min-w-0 flex-1 border-0 bg-transparent font-mono text-[17px] text-ink placeholder:text-pencil focus:outline-none disabled:opacity-60"
            />
          </div>
          <SketchButton
            type="submit"
            disabled={isSubmitting || !value.trim()}
            className="mt-3 min-h-12 w-full text-base sm:absolute sm:right-2 sm:top-2 sm:mt-0 sm:h-12 sm:w-auto sm:px-5"
          >
            <span className="grid">
              <span
                className={`[grid-area:1/1] transition-opacity duration-150 ${isSubmitting ? "opacity-0" : "opacity-100"}`}
              >
                Read this repo →
              </span>
              <span
                aria-hidden="true"
                className={`flex items-center justify-center [grid-area:1/1] transition-opacity duration-150 ${isSubmitting ? "opacity-100" : "opacity-0"}`}
              >
                <span
                  className={`h-4 w-4 rounded-full border-2 border-ink/30 border-t-ink ${isSubmitting ? "motion-safe:animate-spin" : ""}`}
                />
              </span>
            </span>
          </SketchButton>
        </div>
      </form>

      <p
        id={helperId}
        aria-live="polite"
        className="mt-3 min-h-6 text-sm leading-6 text-pencil"
      >
        {helper}
      </p>

      {recent.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-pencil">Recent:</span>
          {recent.map((url) => (
            <button
              key={url}
              type="button"
              onClick={() => fill(url)}
              disabled={isSubmitting}
              title={url}
              className="sketch-sm sketch-press focus-ring max-w-full truncate bg-paper px-2.5 py-1 font-mono text-xs"
            >
              {url.replace(/^https?:\/\/(www\.)?github\.com\//i, "")}
            </button>
          ))}
        </div>
      )}

      {error && (
        <StickyNote
          color="blossom"
          title="Couldn't index that"
          role="alert"
          className="play a-rise-jitter mt-4"
        >
          <p className="text-sm">{error}</p>
        </StickyNote>
      )}
    </div>
  );
}
