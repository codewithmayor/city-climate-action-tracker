import type { CitySettings, ClimateAction } from "../lib/climate";
import { summarizePlan } from "../lib/dashboard";
import { ActionTable, formatNumber } from "./action-table";

const percentFormat = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 2 });

export function PublicViewer({ settings, actions }: { settings: CitySettings; actions: ClimateAction[] }) {
  const plan = summarizePlan(settings, actions);
  const number = (value: number) => formatNumber.format(value);

  return (
    <>
      <section aria-labelledby="overview-heading">
        <div className="section-heading">
          <h2 id="overview-heading">Emissions overview</h2>
          <p>Annual baseline of <strong>{number(settings.baselineEmissions)} tons CO₂/year</strong></p>
        </div>
        <dl className="metrics">
          <div className="panel metric">
            <dt>All listed estimates</dt>
            <dd>{number(plan.listed)} <small>tons/year</small></dd>
            <dd className="metric-note">{percentFormat.format(plan.listedPercent / 100)} of baseline</dd>
          </div>
          <div className="panel metric">
            <dt>Estimates from completed actions</dt>
            <dd>{number(plan.completed)} <small>tons/year</small></dd>
            <dd className="metric-note">Estimated annual reductions from completed work</dd>
          </div>
          <div className="panel metric">
            <dt>Target-eligible estimates</dt>
            <dd>{number(plan.eligible)} <small>tons/year</small></dd>
            <dd className="metric-note">Actions starting by {settings.targetYear}</dd>
          </div>
        </dl>
      </section>
      <section className="panel target-panel" aria-labelledby="target-heading">
        <div>
          <div className="target-title">
            <h2 id="target-heading">Net zero by {settings.targetYear}</h2>
            <span className={`target-badge ${plan.onTrack ? "on-track" : "off-track"}`}>
              {plan.onTrack ? "On track" : "Off track"}
            </span>
          </div>
          <p>
            This plan-coverage check assumes every action starting by {settings.targetYear} delivers its full annual
            reduction by then. The plan has no completion dates, so actual timing is unknown.
          </p>
        </div>
        <div className="target-gap">
          <strong>{number(plan.gap)} <small>tons/year</small></strong>
          <span>Remaining target gap</span>
        </div>
      </section>
      <div className="public-details">
        <section className="panel detail-panel" aria-labelledby="actions-heading">
          <h2 id="actions-heading">Climate actions</h2>
          <ActionTable actions={actions} />
        </section>
        <section className="panel detail-panel" aria-labelledby="sectors-heading">
          <h2 id="sectors-heading">By sector</h2>
          <p className="sector-note">All listed estimates, tons/year</p>
          <dl className="sector-list">
            {Array.from(plan.bySector, ([sector, total]) => (
              <div key={sector}>
                <dt className="capitalize">{sector}</dt>
                <dd>{number(total)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
