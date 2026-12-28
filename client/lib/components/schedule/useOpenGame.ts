import { router } from "expo-router";
import { useCallback } from "react";
import { usePlayer } from "@/lib/bootstrap/PlayerProvider";
import { goTo } from "@/lib/utils/navigation";

const SCHEDULE_ROUTE = "/(pages)/(user)/schedule";

export function useOpenGame(origin = SCHEDULE_ROUTE): (gameId: string) => void {
  const { player } = usePlayer();

  return useCallback(
    (gameId: string) => {
      if (player?.team && player?.$id) {
        goTo(origin, `/game?gameId=${gameId}&from=${origin}`);
        return;
      }
      router.push({
        pathname: "/(pages)/(team-player)/choose-your-character",
        params: { gameId },
      });
    },
    [player, origin],
  );
}
