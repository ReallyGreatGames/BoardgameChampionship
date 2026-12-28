import { Models } from "react-native-appwrite";

export type Game = {
  durationMinutesTotal: number;
  roundSecondsTotal: number;
  direction: "up" | "down";
  colors: string[];
  resultQuestions?: string | null;
} & Models.Row & Models.Document;