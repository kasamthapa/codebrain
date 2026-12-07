<div align="center">
  <img src="./logo.png" alt="CodeBrain: ask any repo, get the exact lines" width="420" />
</div>

## What it is

CodeBrain answers plain-English questions about a public GitHub repository and shows which files and lines each answer comes from. It indexes a repository once, then answers every question from the five chunks of code and documentation that best match it.

**Live:** https://codebrain-gamma.vercel.app

<p align="center">
  <img src="docs/screenshots/landing.png" alt="CodeBrain landing page: paste a GitHub link and ask about the repo" width="720" />
</p>

## Demo

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/screenshots/chat-citations.png" alt="A question about how passwords are stored, answered with file names, line numbers and a Sources list" width="440" /><br />
      <sub>Answer with file names and line numbers</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/screenshots/follow-up.png" alt="A follow-up question, &quot;Which algorithm does it use, and how many rounds?&quot;, answered from the same code" width="440" /><br />
      <sub>Follow-up question, answered from the same code</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/screenshots/readme-answer.png" alt="A question about what a project does, answered from its README" width="440" /><br />
      <sub>"What does this project do?", answered from its README</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/screenshots/landing-mobile.png" alt="The landing page on a phone" width="200" /><br />
      <sub>Landing page on a phone</sub>
    </td>
  </tr>
</table>

## How it works

<p align="center">
  <img src="docs/screenshots/architecture.png" alt="How CodeBrain indexes a repository and answers a question" width="720" />
</p>

### Index

1. **Fetch** the repository from GitHub (one Git Trees call, then the file contents). Lock files, build output, `node_modules`, binaries and media are skipped. Among Markdown files, only `README.md` is kept.
2. **Chunk.** `.ts`, `.tsx`, `.js` and `.jsx` files are parsed into an AST and split into functions, classes, types and other top-level declarations, each stored with its exact start and end line. Each file's imports are merged into one chunk. README files are split by heading, so each section is a chunk.
3. **Embed** every chunk with `gemini-embedding-001`.
4. **Store** the vectors in Supabase Postgres with pgvector. This happens in one insert, after every chunk has been embedded, so a repository is stored whole or not at all.

### Ask

1. **Rewrite, if it is a follow-up.** The client sends the last 5 turns of the chat. Gemini rewrites the new question into one that makes sense on its own ("it" becomes the actual file or function name). A question that already stands alone is returned unchanged, and the first question of a chat skips this step.
2. **Retrieve.** The question is embedded with the same model, and the 5 closest chunks are found by cosine similarity (pgvector `<=>`), limited to the chosen repository. Import chunks are excluded.
3. **Answer.** Gemini 2.5 Flash is told to answer only from those chunks. Every line of code in the prompt starts with its real line number, so the model copies the number it cites instead of counting lines.
4. **Stream.** The answer is sent to the browser over Server-Sent Events. The client reads it with `fetch`, not `EventSource`, because the request has a POST body.

## What I measured and fixed

I measured CodeBrain on [Critch](https://github.com/kasamthapa/critch), one of my own projects, using questions I wrote and marked by hand.

| What | Before | After | How measured |
| --- | --- | --- | --- |
| Chunks stored when indexing | 100 of 157 (silently dropped) | 157 of 157 | Token-aware batching for the embedding API; counted in the DB |
| Retrieval recall on a hand-made golden set (Critch repo) | 0 of 20 | 18 of 20 | Hand-checked |
| Citation accuracy (answers where every cited line points at the code it describes) | 3 of 7 | 6 of 7 | Same 7 questions, hand-marked under a strict rule, one run each |
| Follow-up questions retrieving the right code | 1 of 3 | 3 of 3 | 3 written test cases, local server log, one run each |

**Chunks stored.** Indexing reported success but stored only part of the repository: 100 of Critch's 157 chunks. The embedding step sent chunks to Gemini in fixed-size batches. When a batch hit a rate limit, the error was logged and the batch was skipped, and the answers were often in the skipped batches. I replaced it with batches packed by estimated token size, a running count of tokens sent this minute with a wait before any batch that would go over, retries for per-minute limits, and a clear stop for the daily limit. Nothing is written to the database until every batch has embedded. The result is 157 of 157 chunks, counted in the database.

**Retrieval recall.** My first evaluation scored 0 of 20, and I spent a while blaming the retrieval. The incomplete index above was the larger part of the problem. Two smaller changes went in at the same time: one-line chunks are dropped, and import chunks are skipped at retrieval, because they were outranking the code that does the work. After all three, recall is 18 of 20. I did not test the changes one at a time, so I can't say how much each one contributed. One of the two misses is a one-line chunk that the chunker now filters out.

**Citation accuracy.** Answers explained the right code but often cited the wrong lines. In one answer the cited lines were past the end of the file, and two answers about the same function gave different numbers for the same code. The model was counting lines in unnumbered code. Now every line in the prompt starts with its real line number, and the instructions say to copy a number from the start of a line and never count. If a chunk's text doesn't match its stored line range, numbering is skipped for that chunk rather than risk wrong numbers. On the same 7 questions, marked by hand under a strict rule (every cited line must point at the code it describes), accuracy went from 3 of 7 to 6 of 7.

**Follow-up questions.** A question like "Which algorithm does it use, and how many rounds?" was embedded as written, and "it" carries no meaning to an embedding model, so retrieval returned unrelated code. Follow-ups are now rewritten into standalone questions using recent chat history before retrieval. If the rewrite fails, the original question is used. On 3 written test cases, I checked the rewritten question and the retrieved chunks in the local server log. The right code came back for 3 of 3, up from 1 of 3.

## Known limits

- Chat history lives in the browser. Refreshing the page clears it.
- It runs on the free Gemini quota, shared by everyone using the same API key. A follow-up uses 2 Gemini model calls (the rewrite, then the answer), plus one embedding call for the question.
- Follow-ups are not reliable every time. On 7 Dec the same follow-up failed once on the live site and worked on a retry.
- README chunks can crowd code out of the top 5 for "how does X work" questions.
- Very large chunks (for example, one ~485-line React component) can match many questions loosely.
- Repositories over 900 chunks are rejected. A repo URL without `https://` sent straight to the API gives a generic error. The web app adds `https://` itself.
- Only `.ts`, `.tsx`, `.js`, `.jsx` and `README.md` files are indexed. A repository that is already indexed is not refreshed.
- The evaluation is small: hand-marked, one run each.

## Tech stack

- **Client:** React, Vite, TypeScript, Tailwind CSS. Hosted on Vercel.
- **Server:** Express, TypeScript. Hosted on Render.
- **Database:** Supabase Postgres with pgvector.
- **Models:** Gemini. `gemini-embedding-001` for embeddings and Gemini 2.5 Flash for answers and question rewriting.
- **Tests:** Vitest.

## Run it locally

You need Node.js and a Postgres database with the `pgvector` extension (a Supabase project works). No migrations are checked in, so create the table first:

<details>
<summary>Database schema</summary>

Reconstructed from the code; check it against your own table.

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunk (
  id          bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  created_at  timestamptz NOT NULL DEFAULT now(),
  "repoUrl"   varchar,
  content     varchar,
  "filePath"  varchar,
  "startLine" smallint,
  "endLine"   smallint,
  type        text,
  extension   text,
  embedding   vector(768)
);

CREATE INDEX chunk_embedding_idx ON chunk USING hnsw (embedding vector_cosine_ops);
```

</details>

Server:

```bash
cd server
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

Client, in a second terminal:

```bash
cd client
npm install
npm run dev
```

Server tests:

```bash
cd server && npm test
```

Environment variables, names only:

| Where | Name | Notes |
| --- | --- | --- |
| `server/.env` | `GEMINI_API_KEY` | Google AI Studio key, used for embeddings, answers and rewriting |
| `server/.env` | `GITHUB_TOKEN` | Fine-grained token with read-only access to public repositories |
| `server/.env` | `DATABASE_URL` | Supabase (Postgres) connection string. This is the only database variable the code reads |
| `server/.env` | `PORT`, `CORS_ORIGIN` | Required: the server won't start without them |
| `server/.env` | `EVAL_LOG` | Optional. Set to `true` to log the retrieved chunks and the rewritten question |
| `client/.env` | `VITE_API_BASE_URL` | API base including the route prefix, `/api/v1/codebrain` |

## Built with

Built with Claude Code. Designed, measured and reviewed by me, Kasam Thapa Magar.
