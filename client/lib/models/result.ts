import { Models } from "react-native-appwrite";


export type Result = {
  gameId: string;
  table: number;
  note?: string;
  placements?: string[];
  scores?: number[];
  signatureIds?: string[];
  statistics?: string | null;
  submitted: boolean;
} & Models.Document;

export const NO_SIGNATURE = "none";
