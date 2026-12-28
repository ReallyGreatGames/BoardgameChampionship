import type {
  AnswerValue,
  ResultAnswers,
  ResultQuestion,
  ResultQuestionType,
} from "@/lib/models/result-question";

const PLAYER_COUNT = 4;
const TYPES: ResultQuestionType[] = ["boolean", "string", "integer", "decimal"];

export type AnswerDrafts = Record<string, string[]>;

export type AnswerState = "empty" | "invalid" | "valid";

function parseJson(raw: string | null | undefined): unknown {
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function parseQuestions(raw: string | null | undefined): ResultQuestion[] {
  const parsed = parseJson(raw);
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed
    .filter((q) => typeof q?.id === "string" && TYPES.includes(q.type))
    .map((q) => ({
      id: q.id,
      label: { de: q.label?.de ?? "", en: q.label?.en ?? "" },
      type: q.type,
      scope: q.scope === "player" ? "player" : "table",
      required: q.required === true,
      options: Array.isArray(q.options) ? q.options.map(String) : [],
    }));
}

export function answerCount(question: ResultQuestion): number {
  return question.scope === "player" ? PLAYER_COUNT : 1;
}

export function parseAnswerValue(
  type: ResultQuestionType,
  draft: string,
): AnswerValue | null {
  const text = draft.trim();
  if (type === "string") {
    return text || null;
  }
  if (type === "boolean") {
    return text === "true" ? true : text === "false" ? false : null;
  }
  const pattern = type === "integer" ? /^-?\d+$/ : /^-?\d+([.,]\d+)?$/;
  return pattern.test(text) ? Number(text.replace(",", ".")) : null;
}

export function answerState(question: ResultQuestion, draft: string): AnswerState {
  if (!draft.trim()) {
    return "empty";
  }
  const value = parseAnswerValue(question.type, draft);
  if (value === null) {
    return "invalid";
  }
  if (question.options.length > 0 && !question.options.includes(String(value))) {
    return "invalid";
  }
  return "valid";
}

export function areAnswersComplete(
  questions: readonly ResultQuestion[],
  drafts: AnswerDrafts,
): boolean {
  return questions.every((question) =>
    Array.from({ length: answerCount(question) }, (_, i) =>
      answerState(question, drafts[question.id]?.[i] ?? ""),
    ).every((state) => state === "valid" || (state === "empty" && !question.required)),
  );
}

export function parseAnswers(raw: string | null | undefined): AnswerDrafts {
  const parsed = parseJson(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(parsed)
      .filter(([, values]) => Array.isArray(values))
      .map(([id, values]) => [
        id,
        (values as unknown[]).map((v) => (v === null || v === undefined ? "" : String(v))),
      ]),
  );
}

export function toAnswers(
  questions: readonly ResultQuestion[],
  drafts: AnswerDrafts,
): ResultAnswers {
  return Object.fromEntries(
    questions.map((question) => [
      question.id,
      Array.from({ length: answerCount(question) }, (_, i) =>
        parseAnswerValue(question.type, drafts[question.id]?.[i] ?? ""),
      ),
    ]),
  );
}

export function serializeAnswers(
  questions: readonly ResultQuestion[],
  drafts: AnswerDrafts,
): string {
  return JSON.stringify(toAnswers(questions, drafts));
}

export function setAnswer(
  drafts: AnswerDrafts,
  questionId: string,
  index: number,
  value: string,
): AnswerDrafts {
  const next = Array.from({ length: PLAYER_COUNT }, (_, i) => drafts[questionId]?.[i] ?? "");
  next[index] = value;
  return { ...drafts, [questionId]: next };
}

export function normalizeOptions(
  type: ResultQuestionType,
  text: string,
): { options: string[]; invalid: string[] } {
  if (type === "boolean") {
    return { options: [], invalid: [] };
  }
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const invalid = lines.filter((line) => parseAnswerValue(type, line) === null);
  const options = lines
    .filter((line) => !invalid.includes(line))
    .map((line) => String(parseAnswerValue(type, line)));
  return { options: [...new Set(options)], invalid };
}
