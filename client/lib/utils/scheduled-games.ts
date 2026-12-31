import { localizeText } from "@/lib/i18n/content";
import type { Schedule } from "@/lib/models/schedule";

export type ScheduledGame = {
  gameId: string;
  title: string;
  icon?: string;
  items: Schedule[];
};

export function listScheduledGames(schedules: Schedule[], language: string): ScheduledGame[] {
  const games = new Map<string, ScheduledGame>();
  const sorted = [...schedules].sort((a, b) => a.sortIndex - b.sortIndex);
  for (const item of sorted) {
    if (!item.gameId) {
      continue;
    }
    const known = games.get(item.gameId);
    if (known) {
      known.items.push(item);
      continue;
    }
    games.set(item.gameId, {
      gameId: item.gameId,
      title: localizeText(item.title, language),
      icon: item.icon,
      items: [item],
    });
  }
  return [...games.values()];
}

export function gameSettingsHref(gameId: string, from?: string): string {
  const origin = from ? `&from=${encodeURIComponent(from)}` : "";
  return `/admin?tab=games&gameId=${encodeURIComponent(gameId)}${origin}`;
}
