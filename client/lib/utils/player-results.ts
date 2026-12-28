import type { Result } from "@/lib/models/result";
import type { Table } from "@/lib/models/table";
import { resolveGameId } from "@/lib/utils";
import { computeTablePoints } from "@/lib/utils/placements";

export type PlayerGameResultStatus = "none" | "saved" | "submitted";

export type PlayerGameResult = {
  table: Table | null;
  seat: number;
  status: PlayerGameResultStatus;
  placement: number | null;
  score: number | null;
  points: number | null;
};

export function findPlayerTable(
  tables: Table[],
  gameId: string,
  playerId: string,
): Table | null {
  return (
    tables.find(
      (table) =>
        resolveGameId(table.game) === gameId &&
        table.players?.some((p) => p.$id === playerId),
    ) ?? null
  );
}

export function resolvePlayerGameResult(
  tables: Table[],
  results: Result[],
  gameId: string,
  playerId: string,
): PlayerGameResult {
  const table = findPlayerTable(tables, gameId, playerId);
  const seat = table?.players.findIndex((p) => p.$id === playerId) ?? -1;
  const result = table
    ? results.find((r) => r.gameId === gameId && r.table === table.tableNumber)
    : undefined;

  if (!result || seat < 0) {
    return { table, seat, status: "none", placement: null, score: null, points: null };
  }

  const placements = result.placements ?? [];
  const placement = placements[seat] ? Number(placements[seat]) : NaN;
  const hasPlacement = Number.isFinite(placement);

  return {
    table,
    seat,
    status: result.submitted ? "submitted" : "saved",
    placement: hasPlacement ? placement : null,
    score: result.scores?.[seat] ?? null,
    points:
      result.submitted && hasPlacement
        ? computeTablePoints(placements)[seat] ?? null
        : null,
  };
}
