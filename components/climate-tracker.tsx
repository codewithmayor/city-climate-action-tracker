"use client";

import { useRef, useState } from "react";
import type { ActionFields, CitySettings, ClimateAction } from "../lib/climate";
import { greenville } from "../lib/greenville";
import { CityAdmin } from "./city-admin";
import { PublicViewer } from "./public-viewer";

export function ClimateTracker() {
  const [role, setRole] = useState<"public" | "admin">("public");
  const [settings, setSettings] = useState<CitySettings>({
    baselineEmissions: greenville.baselineEmissions,
    targetYear: greenville.targetYear,
  });
  const [actions, setActions] = useState<ClimateAction[]>(() =>
    greenville.actions.map((action, index) => ({ ...action, id: index + 1 })),
  );
  const nextActionId = useRef(greenville.actions.length + 1);

  function saveAction(fields: ActionFields, id?: number) {
    if (id === undefined) {
      const newAction = { ...fields, id: nextActionId.current++ };
      setActions((current) => [...current, newAction]);
      return;
    }
    setActions((current) => current.map((action) => (action.id === id ? { ...fields, id } : action)));
  }

  function removeAction(id: number) {
    setActions((current) => current.filter((action) => action.id !== id));
  }

  return (
    <>
      <header className="masthead">
        <div className="shell masthead-inner">
          <div>
            <p className="city-name">{greenville.city}</p>
            <h1>Climate Action Tracker</h1>
          </div>
          <fieldset className="role-switch" aria-describedby="demo-note">
            <legend>Demo role</legend>
            <div className="role-options">
              <button type="button" aria-pressed={role === "public"} onClick={() => setRole("public")}>
                Public Viewer
              </button>
              <button type="button" aria-pressed={role === "admin"} onClick={() => setRole("admin")}>
                City Admin
              </button>
            </div>
            <p id="demo-note">Anyone can switch views in this demo.</p>
          </fieldset>
        </div>
      </header>
      <main className="shell main-content">
        {role === "public" && <PublicViewer settings={settings} actions={actions} />}
        <div hidden={role !== "admin"}>
          <CityAdmin
            settings={settings}
            actions={actions}
            onSaveSettings={setSettings}
            onSaveAction={saveAction}
            onRemoveAction={removeAction}
          />
        </div>
      </main>
    </>
  );
}
