import { useEffect, useMemo, useState } from "react";
import type { MessageOfTheDay } from "@/lib/models/message-of-the-day";
import { useMessageStore } from "@/lib/stores/appwrite/message-store";
import { isMessageActive, latestMessage } from "@/lib/utils/message-of-the-day";

const MAX_TIMEOUT_MS = 2 ** 31 - 1;

export function useMessageOfTheDay(): MessageOfTheDay | null {
  const collection = useMessageStore((s) => s.collection);
  const [now, setNow] = useState(Date.now);

  const message = useMemo(() => latestMessage(collection), [collection]);
  const expiresAt = message?.expiresAt;

  useEffect(() => {
    if (!expiresAt) {
      return;
    }
    const remaining = Date.parse(expiresAt) - Date.now();
    if (remaining <= 0 && Date.parse(expiresAt) <= now) {
      return;
    }
    const id = setTimeout(
      () => setNow(Date.now()),
      Math.min(Math.max(remaining, 0), MAX_TIMEOUT_MS),
    );
    return () => clearTimeout(id);
  }, [expiresAt, now]);

  return message && isMessageActive(message, now) ? message : null;
}
