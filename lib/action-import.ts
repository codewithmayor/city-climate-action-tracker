import type { ActionFields } from "./climate";

export const maxImportLength = 4000;

export type ImportDraft = {
  [Field in keyof ActionFields]: ActionFields[Field] | null;
} & { startYearInferred: boolean };

export type ImportResult = { draft: ImportDraft } | { error: string };
