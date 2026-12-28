import type { Models } from "react-native-appwrite";
import type { LotteryOption, OptionsLotteryRow } from "@/lib/models/options-lottery";
import type { Schedule } from "@/lib/models/schedule";
import type { Table } from "@/lib/models/table";
import { getLotteryPhotosForGame } from "@/lib/utils/lottery";
import { getOptionsLotteriesForGame, getResultForTable } from "@/lib/utils/options-lottery";
import { findPlayerTable } from "@/lib/utils/player-results";

const MAX_GAMES = 2;

export type PlayerDrawings = {
  gameId: string;
  title: string;
  tableNumber: number | null;
  results: { id: string; name: string; options: LotteryOption[] }[];
  photoIds: string[];
};

export function listPlayerDrawings(input: {
  schedules: Schedule[];
  tables: Table[];
  optionsRows: OptionsLotteryRow[];
  photos: Models.File[];
  playerId: string;
}): PlayerDrawings[] {
  const open = [...input.schedules]
    .sort((a, b) => a.sortIndex - b.sortIndex)
    .filter((item) => item.gameId && (item.isActive || !item.isFinished));
  const byGame = new Map<string, Schedule>();
  for (const item of open) {
    if (!byGame.has(item.gameId!)) {
      byGame.set(item.gameId!, item);
    }
  }

  return [...byGame]
    .map(([gameId, item]) => {
      const tableNumber =
        findPlayerTable(input.tables, gameId, input.playerId)?.tableNumber ?? null;
      const results =
        tableNumber === null
          ? []
          : getOptionsLotteriesForGame(input.optionsRows, gameId).map((lottery) => ({
              id: lottery.$id,
              name: lottery.name,
              options: (getResultForTable(lottery, tableNumber)?.optionIds ?? [])
                .map((id) => lottery.options.find((option) => option.id === id))
                .filter((option): option is LotteryOption => option !== undefined),
            }));
      return {
        gameId,
        title: item.title,
        tableNumber,
        results: results.filter((result) => result.options.length > 0),
        photoIds: getLotteryPhotosForGame(input.photos, gameId).map((photo) => photo.fileId),
      };
    })
    .filter((game) => game.results.length > 0 || game.photoIds.length > 0)
    .slice(0, MAX_GAMES);
}
