import { useMemo } from "react";
import type { Game } from "@/lib/models/game";
import type { OptionsLottery } from "@/lib/models/options-lottery";
import type { ResultQuestion } from "@/lib/models/result-question";
import { useLotteryStore } from "@/lib/stores/appwrite/lottery-store";
import { useOptionsLotteryStore } from "@/lib/stores/appwrite/options-lottery-store";
import { useRuleStore } from "@/lib/stores/appwrite/rule-store";
import { useTimerSettingsStore } from "@/lib/stores/appwrite/timer-settings-store";
import { getLotteryPhotosForGame } from "@/lib/utils/lottery";
import { getOptionsLotteriesForGame } from "@/lib/utils/options-lottery";
import { parseQuestions } from "@/lib/utils/result-questions";

export type GameSetup = {
  game: Game | undefined;
  ruleCount: number;
  photoCount: number;
  optionsLotteries: OptionsLottery[];
  questions: ResultQuestion[];
};

export function useGameSetup(gameId: string): GameSetup {
  const game = useTimerSettingsStore((s) => s.collection.find((g) => g.$id === gameId));
  const rules = useRuleStore((s) => s.collection);
  const photos = useLotteryStore((s) => s.collection);
  const optionsRows = useOptionsLotteryStore((s) => s.collection);

  return useMemo(
    () => ({
      game,
      ruleCount: rules.filter((rule) => rule.gameId === gameId).length,
      photoCount: getLotteryPhotosForGame(photos, gameId).length,
      optionsLotteries: getOptionsLotteriesForGame(optionsRows, gameId),
      questions: parseQuestions(game?.resultQuestions),
    }),
    [game, rules, photos, optionsRows, gameId],
  );
}
