import { Models } from "react-native-appwrite";

export type MessageOfTheDay = {
  text: string;
  publishedAt: string;
  expiresAt?: string | null;
} & Models.Document;

export const MESSAGE_ROW_ID = "current";
