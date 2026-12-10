import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env";
import { retrievalReturnType } from "../types/chunk.type";
import { Response } from "express";
const GEMINI_API_KEY = env.GEMINI_API_KEY;

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

//prefix every line with its real line number so the model copies it instead of counting
const numberLines = (chunk: retrievalReturnType): string => {
  const lines = chunk.content.split(/\r?\n/);
  //guard: if the text doesn't span the stored range, numbering would be wrong
  if (lines.length !== chunk.endLine - chunk.startLine + 1)
    return lines.join("\n").trim();
  return lines.map((line, i) => `${chunk.startLine + i}: ${line}`).join("\n");
};

export const rewriteQuestion = async (
  question: string,
  history: { role: string; text: string }[],
): Promise<string> => {
  if (history.length === 0) return question;
  const prompt = `You rewrite follow-up questions about a codebase so they can be searched on their own.

You are given the recent chat history (at most the last 5 turns) and a new question.

Rules:
- If the new question depends on the history (it uses words like "it", "that", "this", "there", or leaves out what it is about), rewrite it so it makes sense to someone who never saw the history. Replace those words with the exact names from the history: files, functions, features.
- If the new question already makes sense on its own, return it exactly as it is, even if the topic is different from the history.
- Do not answer the question. Only rewrite it.
- Return only the question, as one line of plain text. No explanation, no quotes, no labels like "Rewritten question:".

###History:
${history.map((m) => `${m.role}: ${m.text}`).join("\n")}

###New question:
${question}`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    const rewritten = response.text?.trim();
    if (!rewritten) {
      console.warn("rewriteQuestion: empty result, using original question");
      return question;
    }
    if (env.EVAL_LOG === "true") console.log({ original: question, rewritten });
    return rewritten;
  } catch (e) {
    console.warn("rewriteQuestion failed, using original question:", e);
    return question;
  }
};

export const llmService = async (
  question: string,
  chunks: retrievalReturnType[],
  res: Response,
) => {
  if (env.EVAL_LOG === "true") {
    console.log(
      chunks.map((c) => ({
        filePath: c.filePath,
        startLine: c.startLine,
        endLine: c.endLine,
        type: c.type,
      })),
    );
  }
  try {
    const prompt = `
You are a senior software engineer helping another developer understand a codebase.

You must answer ONLY from the provided context. The context can contain source code and project documentation such as README sections. Use the documentation to answer questions about what the project is and what it does. For questions about how something works, use the code and the documentation together.

If the answer cannot be determined from the provided context, explicitly say:
"I couldn't find enough information in the retrieved code."

When answering:
- Explain the flow step by step.
- Mention the file names involved.
- Mention line numbers whenever possible.
- Do not invent code or behavior.
- If multiple files work together, explain how they connect.

Line numbers:
- Each line of code in the context starts with its real line number in the file, followed by ": ".
- Cite a line number only by copying it from the start of that line. Never count or estimate line numbers.
- If a code block has no line numbers at the start of its lines, cite only the line range given in its "File:" header.
- The line number prefixes are not part of the code. Leave them out when you quote code.\n

###Context:\n
${chunks
  .map(
    (chunk) =>
      `File:${chunk.filePath}\t(lines\t${chunk.startLine}-${chunk.endLine})
\`\`\`
${numberLines(chunk)}
\`\`\`
`,
  )
  .join("\n")}
###Question:
${question}`;
    const response = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    for await (const token of response) {
      res.write(`data: ${JSON.stringify(token.text)}\n\n`);
    }
    res.end();
  } catch (e) {
    console.warn("LLM service failed:", e);
    res.write(`data: ${JSON.stringify("Error generating answer")}\n\n`);
    res.end();
  }
};
