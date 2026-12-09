export const sectors = ["transport", "energy", "buildings", "waste", "land use"] as const;
export const statuses = ["planned", "in progress", "completed"] as const;

export type Sector = (typeof sectors)[number];
export type Status = (typeof statuses)[number];

export type CitySettings = {
  baselineEmissions: number;
  targetYear: number;
};

export type ActionFields = {
  title: string;
  sector: Sector;
  annualReduction: number;
  status: Status;
  startYear: number;
};

export type ClimateAction = ActionFields & { id: number };
