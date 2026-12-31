import type { LocalizedText } from "@/lib/i18n/content";

export type ResultQuestionType = "boolean" | "string" | "integer" | "decimal";

export type ResultQuestionScope = "table" | "player";

export type ResultQuestion = {
  id: string;
  label: LocalizedText;
  type: ResultQuestionType;
  scope: ResultQuestionScope;
  required: boolean;
  options: string[];
};

export type AnswerValue = string | number | boolean;

export type ResultAnswers = Record<string, (AnswerValue | null)[]>;
