import Big from "big.js";
import { sectors, type ActionFields, type CitySettings, type Sector } from "./climate";

export function summarizePlan(settings: CitySettings, actions: readonly ActionFields[]) {
  const zero = new Big(0);
  const bySector = new Map<Sector, Big>();
  let listed = zero;
  let completed = zero;
  let eligible = zero;

  for (const action of actions) {
    const { annualReduction, sector, startYear, status } = action;
    listed = listed.plus(annualReduction);
    bySector.set(sector, (bySector.get(sector) ?? zero).plus(annualReduction));
    if (status === "completed") completed = completed.plus(annualReduction);
    if (startYear <= settings.targetYear) eligible = eligible.plus(annualReduction);
  }

  const remaining = new Big(settings.baselineEmissions).minus(eligible);
  const onTrack = remaining.lte(0);

  return {
    listed: listed.toNumber(),
    completed: completed.toNumber(),
    eligible: eligible.toNumber(),
    bySector: new Map(sectors.map((sector) => [sector, (bySector.get(sector) ?? zero).toNumber()])),
    listedPercent: listed.times(100).div(settings.baselineEmissions).toNumber(),
    gap: onTrack ? 0 : remaining.toNumber(),
    onTrack,
  };
}
