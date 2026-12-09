import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ImportDraft } from "../lib/action-import";
import { sectors, statuses, type ActionFields, type CitySettings, type ClimateAction } from "../lib/climate";
import { validateAction, validateSettings } from "../lib/validation";
import { ActionTable } from "./action-table";
import { ActionImport } from "./action-import";

export function CityAdmin({
  settings,
  actions,
  onSaveSettings,
  onSaveAction,
  onRemoveAction,
}: {
  settings: CitySettings;
  actions: ClimateAction[];
  onSaveSettings: (settings: CitySettings) => void;
  onSaveAction: (fields: ActionFields, id?: number) => void;
  onRemoveAction: (id: number) => void;
}) {
  const [editing, setEditing] = useState<ClimateAction | null>(null);
  const [imported, setImported] = useState<{ draft: ImportDraft; revision: number } | null>(null);
  const formDirty = useRef(false);
  const [settingsError, setSettingsError] = useState("");
  const [settingsNotice, setSettingsNotice] = useState("");
  const [actionNotice, setActionNotice] = useState("");

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = validateSettings({
      baselineEmissions: data.get("baselineEmissions"),
      targetYear: data.get("targetYear"),
    });
    if ("error" in result) {
      setSettingsNotice("");
      setSettingsError(result.error);
      return;
    }
    onSaveSettings(result.value);
    setSettingsError("");
    setSettingsNotice("City settings saved.");
  }

  function editAction(action: ClimateAction) {
    if (editing?.id !== action.id) formDirty.current = false;
    setEditing(action);
    setImported(null);
    setActionNotice("");
  }

  function saveAction(fields: ActionFields) {
    onSaveAction(fields, editing?.id);
    setActionNotice(editing ? "Action updated." : "Action added.");
    clearForm();
  }

  function clearForm() {
    setEditing(null);
    setImported(null);
    formDirty.current = false;
  }

  function loadDraft(draft: ImportDraft, replace = false) {
    if (formDirty.current && !replace) return false;
    setEditing(null);
    setActionNotice("");
    setImported((current) => ({ draft, revision: (current?.revision ?? 0) + 1 }));
    formDirty.current = true;
    return true;
  }

  function removeAction(action: ClimateAction) {
    if (!window.confirm(`Remove “${action.title}”?`)) return;
    onRemoveAction(action.id);
    if (editing?.id === action.id) clearForm();
    setActionNotice("Action removed.");
  }

  return (
    <div className="admin-content">
      <section className="panel detail-panel" aria-labelledby="settings-heading">
        <h2 id="settings-heading">City settings</h2>
        <form onSubmit={saveSettings} noValidate>
          <div className="form-grid">
            <label>
              Baseline emissions (tons CO₂/year)
              <input name="baselineEmissions" type="number" step="any" required defaultValue={settings.baselineEmissions} />
            </label>
            <label>
              Net-zero target year
              <input name="targetYear" type="number" step="1" required defaultValue={settings.targetYear} />
            </label>
          </div>
          {settingsError && <p className="form-error" role="alert">{settingsError}</p>}
          <div className="form-controls">
            <button type="submit" className="primary">Save settings</button>
            <span role="status">{settingsNotice}</span>
          </div>
        </form>
      </section>
      <section className="panel detail-panel" aria-labelledby="manage-heading">
        <h2 id="manage-heading">Manage climate actions</h2>
        <ActionImport onDraft={loadDraft} />
        <ActionForm
          key={imported ? `draft-${imported.revision}` : editing?.id ?? "new"}
          action={editing}
          draft={imported?.draft}
          onSave={saveAction}
          onCancel={clearForm}
          onChange={() => { formDirty.current = true; }}
        />
        <p className="action-notice" role="status">{actionNotice}</p>
        <ActionTable actions={actions} management={{ edit: editAction, remove: removeAction }} />
      </section>
    </div>
  );
}

function ActionForm({
  action,
  draft,
  onSave,
  onCancel,
  onChange,
}: {
  action: ClimateAction | null;
  draft?: ImportDraft;
  onSave: (fields: ActionFields) => void;
  onCancel: () => void;
  onChange: () => void;
}) {
  const [error, setError] = useState("");
  const [showInferredYear, setShowInferredYear] = useState(draft?.startYearInferred ?? false);
  const titleInput = useRef<HTMLInputElement>(null);
  const initialFields = action ?? draft;

  useEffect(() => {
    if (action || draft) titleInput.current?.focus();
  }, [action, draft]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const result = validateAction({
      title: data.get("title"),
      sector: data.get("sector"),
      annualReduction: data.get("annualReduction"),
      status: data.get("status"),
      startYear: data.get("startYear"),
    });
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onSave(result.value);
    if (!initialFields) form.reset();
    setError("");
  }

  return (
    <form className="action-form" aria-labelledby="action-form-heading" onSubmit={submit} onChange={onChange} noValidate>
      <h3 id="action-form-heading">{action ? "Edit action" : draft ? "Review imported draft" : "Add an action"}</h3>
      <div className="form-grid">
        <label className="title-field">
          Action title
          <input ref={titleInput} name="title" required defaultValue={initialFields?.title ?? ""} />
        </label>
        <label>
          Sector
          <select name="sector" required defaultValue={initialFields?.sector ?? ""}>
            <option value="" disabled>Select a sector</option>
            {sectors.map((sector) => <option key={sector} value={sector}>{sector}</option>)}
          </select>
        </label>
        <label>
          Status
          <select name="status" required defaultValue={initialFields?.status ?? ""}>
            <option value="" disabled>Select a status</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <label>
          Annual reduction (tons CO₂/year)
          <input name="annualReduction" type="number" min="0" step="any" required defaultValue={initialFields?.annualReduction ?? ""} />
        </label>
        <div className="start-year-field">
          <label htmlFor="action-start-year">Start year</label>
          <input
            id="action-start-year"
            name="startYear"
            type="number"
            step="1"
            required
            defaultValue={initialFields?.startYear ?? ""}
            aria-describedby={showInferredYear ? "inferred-year-note" : undefined}
            onChange={(event) => {
              setShowInferredYear(Boolean(draft?.startYearInferred) && event.currentTarget.valueAsNumber === draft?.startYear);
            }}
          />
          {showInferredYear && <p id="inferred-year-note" className="field-note">Inferred from ‘by 2027’. Verify the actual start year.</p>}
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-controls">
        <button className="primary" type="submit">{action ? "Save changes" : draft ? "Save action" : "Add action"}</button>
        {initialFields && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
