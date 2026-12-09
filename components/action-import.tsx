import { useState, type FormEvent } from "react";
import { maxImportLength, type ImportDraft, type ImportResult } from "../lib/action-import";

export function ActionImport({ onDraft }: { onDraft: (draft: ImportDraft, replace?: boolean) => boolean }) {
  const [source, setSource] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [candidate, setCandidate] = useState<ImportDraft | null>(null);

  async function extract(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !source.trim()) return;
    setPending(true);
    setError("");
    setCandidate(null);
    try {
      const response = await fetch("/api/import-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source }),
      });
      const result: ImportResult = await response.json();
      if ("error" in result) {
        setError(result.error);
      } else if (!response.ok) {
        setError("Import failed. Try again or enter the action manually.");
      } else if (!onDraft(result.draft)) {
        setCandidate(result.draft);
      }
    } catch {
      setError("Import failed. Try again or enter the action manually.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="import-form" aria-labelledby="import-heading" onSubmit={extract}>
      <h3 id="import-heading">Import from text</h3>
      <label htmlFor="action-source">Climate action description</label>
      <textarea
        id="action-source"
        value={source}
        rows={3}
        maxLength={maxImportLength}
        readOnly={pending}
        aria-describedby="import-description"
        onChange={(event) => {
          setSource(event.currentTarget.value);
          setCandidate(null);
          setError("");
        }}
      />
      <p id="import-description" className="field-note">Paste up to 4,000 characters. The text is sent to OpenAI to prepare an editable draft.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-controls">
        <button type="submit" disabled={pending || !source.trim()}>Extract draft</button>
        <span role="status">{pending ? "Extracting draft…" : ""}</span>
      </div>
      {candidate && (
        <div className="import-confirm">
          <p role="alert">Replace unsaved action edits with the imported draft?</p>
          <div className="form-controls">
            <button type="button" onClick={() => setCandidate(null)}>Keep editing</button>
            <button type="button" onClick={() => {
              onDraft(candidate, true);
              setCandidate(null);
            }}>
              Replace edits
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
