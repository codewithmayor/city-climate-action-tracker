import type { ClimateAction } from "../lib/climate";

export const formatNumber = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 17 });

export function ActionTable({
  actions,
  management,
}: {
  actions: readonly ClimateAction[];
  management?: {
    edit: (action: ClimateAction) => void;
    remove: (action: ClimateAction) => void;
  };
}) {
  if (actions.length === 0) return <p>No climate actions listed.</p>;

  return (
    <div className="table-scroll">
      <table aria-label="Climate actions">
        <thead>
          <tr>
            <th scope="col">Action</th>
            <th scope="col">Sector</th>
            <th scope="col">Status</th>
            <th scope="col" className="numeric">Start year</th>
            <th scope="col" className="numeric">Est. tons/year</th>
            {management && <th scope="col">Manage</th>}
          </tr>
        </thead>
        <tbody>
          {actions.map((action) => (
            <tr key={action.id}>
              <th scope="row">{action.title}</th>
              <td className="capitalize">{action.sector}</td>
              <td><span className="action-status" data-status={action.status}>{action.status}</span></td>
              <td className="numeric">{action.startYear}</td>
              <td className="numeric">{formatNumber.format(action.annualReduction)}</td>
              {management && (
                <td>
                  <div className="row-controls">
                    <button type="button" aria-label={`Edit ${action.title}`} onClick={() => management.edit(action)}>
                      Edit
                    </button>
                    <button type="button" className="danger" aria-label={`Remove ${action.title}`} onClick={() => management.remove(action)}>
                      Remove
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
