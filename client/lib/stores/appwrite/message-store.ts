import { MESSAGE_ROW_ID, type MessageOfTheDay } from "@/lib/models/message-of-the-day";
import { create } from "zustand";
import {
  addToCollection,
  fetchCollection,
  Key,
  RealtimeCollectionStore,
  removeFromCollection,
  updateInCollection,
} from "../real-time-store";

interface MessageState extends RealtimeCollectionStore<MessageOfTheDay> {
  initialized: boolean;
  init: () => Promise<void>;
  publish: (text: string, expiresAt: string | null) => Promise<boolean>;
  clear: () => Promise<boolean>;
}

export const useMessageStore = create<MessageState>((set, get) => {
  const key: Key = "message_of_the_day";

  return {
    collection: [],
    key,
    realtimeSet: set,
    initialized: false,
    init: async () => {
      await fetchCollection<MessageOfTheDay, MessageState>(key, set);
      set({ initialized: true });
    },

    publish: async (text, expiresAt) => {
      const data = { text, expiresAt, publishedAt: new Date().toISOString() };
      const existing = get().collection.find((m) => m.$id === MESSAGE_ROW_ID);
      if (existing) {
        return await updateInCollection<MessageOfTheDay>(key, {
          $id: existing.$id,
          ...data,
        });
      }
      const created = await addToCollection<MessageOfTheDay>(key, data, {
        rowId: MESSAGE_ROW_ID,
      });
      return created !== null;
    },

    clear: async () => {
      const removed = await Promise.all(
        get().collection.map((m) => removeFromCollection<MessageOfTheDay>(key, m)),
      );
      return removed.every(Boolean);
    },
  };
});
