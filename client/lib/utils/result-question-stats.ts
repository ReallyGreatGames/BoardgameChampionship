import type { AnswerValue, ResultQuestion } from "@/lib/models/result-question";
import type { Result } from "@/lib/models/result";
import type { Table } from "@/lib/models/table";
import { resolveGameId, teamName } from "@/lib/utils";
import { parseAnswers, toAnswers } from "@/lib/utils/result-questions";

const PLAYER_COUNT = 4;

export type NumberSummary = {
  min: number;
  avg: number;
  median: number;
  max: number;
};

export type QuestionSummary = {
  answered: number;
  counts: { value: string; count: number }[];
  numbers: NumberSummary | null;
};

export type StatisticsExport = {
  game: { id: string; name: string };
  questions: { id: string; label: string; type: string; scope: string }[];
  tables: {
    table: number;
    note: string;
    answers: Record<string, AnswerValue | null>;
    players: {
      seat: number;
      name: string;
      team: string;
      placement: number | null;
      score: number | null;
      answers: Record<string, AnswerValue | null>;
    }[];
  }[];
};

function submittedResults(results: Result[], gameId: string): Result[] {
  return results
    .filter((r) => r.gameId === gameId && r.submitted)
    .sort((a, b) => a.table - b.table);
}

function summarizeNumbers(values: number[]): NumberSummary | null {
  if (values.length === 0) {
    return null;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return {
    min: sorted[0],
    avg: sorted.reduce((sum, v) => sum + v, 0) / sorted.length,
    median:
      sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2,
    max: sorted[sorted.length - 1],
  };
}

export function summarizeQuestion(
  question: ResultQuestion,
  results: Result[],
  gameId: string,
): QuestionSummary {
  const values = submittedResults(results, gameId)
    .flatMap((r) => toAnswers([question], parseAnswers(r.statistics))[question.id])
    .filter((v): v is AnswerValue => v !== null);

  const isNumeric = question.type === "integer" || question.type === "decimal";
  const fixed = question.type === "boolean" ? ["true", "false"] : question.options;
  const counts = new Map<string, number>(fixed.map((value) => [value, 0]));
  for (const value of values) {
    counts.set(String(value), (counts.get(String(value)) ?? 0) + 1);
  }

  const entries = [...counts].map(([value, count]) => ({ value, count }));
  if (isNumeric) {
    entries.sort((a, b) => Number(a.value) - Number(b.value));
  } else if (fixed.length === 0) {
    entries.sort((a, b) => b.count - a.count);
  }
  return {
    answered: values.length,
    counts: entries,
    numbers: isNumeric ? summarizeNumbers(values as number[]) : null,
  };
}

export function buildStatisticsExport(input: {
  gameId: string;
  gameName: string;
  questions: readonly ResultQuestion[];
  labelOf: (question: ResultQuestion) => string;
  results: Result[];
  tables: Table[];
}): StatisticsExport {
  const { gameId, gameName, questions, labelOf, results, tables } = input;
  const perTable = questions.filter((q) => q.scope === "table");
  const perPlayer = questions.filter((q) => q.scope === "player");

  return {
    game: { id: gameId, name: gameName },
    questions: questions.map((q) => ({
      id: q.id,
      label: labelOf(q),
      type: q.type,
      scope: q.scope,
    })),
    tables: submittedResults(results, gameId).map((result) => {
      const table = tables.find(
        (tbl) => resolveGameId(tbl.game) === gameId && tbl.tableNumber === result.table,
      );
      const answers = toAnswers(questions, parseAnswers(result.statistics));
      return {
        table: result.table,
        note: result.note ?? "",
        answers: Object.fromEntries(perTable.map((q) => [q.id, answers[q.id][0]])),
        players: Array.from({ length: PLAYER_COUNT }, (_, seat) => {
          const player = table?.players?.[seat];
          const placement = result.placements?.[seat];
          return {
            seat: seat + 1,
            name: player?.name ?? "",
            team: player ? teamName(player) : "",
            placement: placement ? Number(placement) : null,
            score: result.scores?.[seat] ?? null,
            answers: Object.fromEntries(perPlayer.map((q) => [q.id, answers[q.id][seat]])),
          };
        }),
      };
    }),
  };
}

function csvCell(value: AnswerValue | null): string {
  if (value === null) {
    return "";
  }
  if (typeof value !== "string") {
    return String(value);
  }
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",;\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function statisticsToCsv(data: StatisticsExport): string {
  const header = [
    "table",
    "seat",
    "player",
    "team",
    "placement",
    "score",
    "note",
    ...data.questions.map((q) => q.label),
  ];
  const rows = data.tables.flatMap((table) =>
    table.players.map((player) => [
      table.table,
      player.seat,
      player.name,
      player.team,
      player.placement,
      player.score,
      table.note,
      ...data.questions.map((q) =>
        q.scope === "player" ? player.answers[q.id] : table.answers[q.id],
      ),
    ]),
  );
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}
