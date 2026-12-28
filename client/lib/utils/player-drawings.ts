import type { Models } from "react-native-appwrite";
import type { LotteryOption, OptionsLotteryRow } from "@/lib/models/options-lottery";
import type { Table } from "@/lib/models/table";
import { getLotteryPhotosForGame } from "@/lib/utils/lottery";
import { getOptionsLotteriesForGame, getResultForTable } from "@/lib/utils/options-lottery";
import { findPlayerTable } from "@/lib/utils/player-results";

export type PlayerDrawings = {
  results: { id: string; name: string; options: LotteryOption[] }[];
  photoIds: string[];
};

export function resolvePlayerDrawings(input: {
  gameId: string;
  playerId: string;
  tables: Table[];
  optionsRows: OptionsLotteryRow[];
  photos: Models.File[];
}): PlayerDrawings | null {
  const table = findPlayerTable(input.tables, input.gameId, input.playerId);
  const results = table
    ? getOptionsLotteriesForGame(input.optionsRows, input.gameId)
        .map((lottery) => ({
          id: lottery.$id,
          name: lottery.name,
          options: (getResultForTable(lottery, table.tableNumber)?.optionIds ?? [])
            .map((id) => lottery.options.find((option) => option.id === id))
            .filter((option): option is LotteryOption => option !== undefined),
        }))
        .filter((result) => result.options.length > 0)
    : [];
  const photoIds = getLotteryPhotosForGame(input.photos, input.gameId).map(
    (photo) => photo.fileId,
  );
  return results.length > 0 || photoIds.length > 0 ? { results, photoIds } : null;
}
