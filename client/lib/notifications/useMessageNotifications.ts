import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { localizeText } from "../i18n/content";
import { useMessageStore } from "../stores/appwrite/message-store";
import { isMessageActive, latestMessage } from "../utils/message-of-the-day";
import { requestNotificationPermissions, triggerLocalNotification } from "./localNotify";

export function useMessageNotifications(enabled: boolean) {
  const collection = useMessageStore((s) => s.collection);
  const initialized = useMessageStore((s) => s.initialized);
  const permissionsRequestedRef = useRef(false);
  const seenRef = useRef<string | null | undefined>(undefined);
  const { t, i18n } = useTranslation(["messageOfTheDay"]);

  useEffect(() => {
    if (!enabled || permissionsRequestedRef.current) {
      return;
    }
    permissionsRequestedRef.current = true;
    requestNotificationPermissions();
  }, [enabled]);

  useEffect(() => {
    if (!initialized) {
      return;
    }
    const message = latestMessage(collection);
    const publishedAt = message?.publishedAt ?? null;
    const previous = seenRef.current;
    seenRef.current = publishedAt;

    if (
      previous === undefined ||
      previous === publishedAt ||
      !enabled ||
      !message ||
      !isMessageActive(message, Date.now())
    ) {
      return;
    }
    triggerLocalNotification(t("heading"), localizeText(message.text, i18n.language));
  }, [collection, initialized, enabled, t, i18n.language]);
}
