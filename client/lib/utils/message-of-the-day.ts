import type { MessageOfTheDay } from "@/lib/models/message-of-the-day";

type MessageTimes = Pick<MessageOfTheDay, "publishedAt" | "expiresAt">;

export function latestMessage<T extends MessageTimes>(messages: readonly T[]): T | null {
  return messages.reduce<T | null>(
    (latest, message) =>
      latest === null || Date.parse(message.publishedAt) > Date.parse(latest.publishedAt)
        ? message
        : latest,
    null,
  );
}

export function isMessageActive(message: MessageTimes, now: number): boolean {
  return !message.expiresAt || Date.parse(message.expiresAt) > now;
}

export function expiryFromMinutes(minutes: number, now: number): string | null {
  return minutes > 0 ? new Date(now + minutes * 60_000).toISOString() : null;
}
