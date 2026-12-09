import { sectors, statuses, type ActionFields, type CitySettings } from "./climate";

type FormFields<Key extends string> = Record<Key, FormDataEntryValue | null>;
type Validation<T> = { value: T } | { error: string };

function readNumber(input: FormDataEntryValue | null): number {
  if (typeof input !== "string") return NaN;
  const value = input.trim();
  const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  return decimal.test(value) ? Number(value) : NaN;
}

export function validateSettings(fields: FormFields<keyof CitySettings>): Validation<CitySettings> {
  const baselineEmissions = readNumber(fields.baselineEmissions);
  const targetYear = readNumber(fields.targetYear);

  if (!Number.isFinite(baselineEmissions) || baselineEmissions <= 0) {
    return { error: "Enter a baseline greater than zero." };
  }
  if (!Number.isSafeInteger(targetYear)) {
    return { error: "Enter a whole number for the target year." };
  }
  return { value: { baselineEmissions, targetYear } };
}

export function validateAction(fields: FormFields<keyof ActionFields>): Validation<ActionFields> {
  const title = typeof fields.title === "string" ? fields.title.trim() : "";
  const sector = sectors.find((option) => option === fields.sector);
  const annualReduction = readNumber(fields.annualReduction);
  const status = statuses.find((option) => option === fields.status);
  const startYear = readNumber(fields.startYear);

  if (!title) return { error: "Enter an action title." };
  if (!sector) return { error: "Choose a sector." };
  if (!Number.isFinite(annualReduction) || annualReduction < 0) {
    return { error: "Enter an annual reduction of zero or more." };
  }
  if (!status) return { error: "Choose a status." };
  if (!Number.isSafeInteger(startYear)) {
    return { error: "Enter a whole number for the start year." };
  }
  return { value: { title, sector, annualReduction, status, startYear } };
}
