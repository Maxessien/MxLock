import { useMemo, useState } from "react";
import { AppAvatar } from "../components/AppAvatar";
import { ArrowIcon, SearchIcon, ShieldIcon } from "../components/icons/Icons";
import type { AppInfo } from "../types/app";

type AppsPageProps = {
  apps: AppInfo[];
  lockedPackages: string[];
  loading: boolean;
  saving: boolean;
  android: boolean;
  onToggleApp: (app: AppInfo) => void;
  onDone: () => void;
};

export function AppsPage({
  apps,
  lockedPackages,
  loading,
  saving,
  android,
  onToggleApp,
  onDone,
}: AppsPageProps) {
  const [search, setSearch] = useState("");
  const visibleApps = useMemo(
    () => apps.filter((app) => app.label.toLowerCase().includes(search.trim().toLowerCase())),
    [apps, search],
  );

  return (
    <section className="apps-page">
      <div className="page-heading apps-heading">
        <div>
          <div className="eyebrow">APP LIBRARY</div>
          <h1>Your apps, your choice.</h1>
          <p className="page-description">Choose which apps should ask for your PIN when opened.</p>
        </div>
        <div className="selected-summary">
          <span>{lockedPackages.length}</span>
          <div>
            <strong>protected</strong>
            <small>{lockedPackages.length === 1 ? "app selected" : "apps selected"}</small>
          </div>
        </div>
      </div>

      <div className="apps-toolbar">
        <label className="search-box">
          <SearchIcon />
          <input
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Find an app..."
            aria-label="Find an app"
          />
          <kbd>⌘ K</kbd>
        </label>
        <span className="apps-count">
          {loading ? "Loading apps..." : `${visibleApps.length} apps on this device`}
        </span>
      </div>

      {!android && (
        <div className="demo-banner">
          <span className="info-icon">i</span>
          Preview mode — connect an Android device to manage its installed apps.
        </div>
      )}

      <div className="apps-grid">
        {visibleApps.map((app, index) => {
          const selected = lockedPackages.includes(app.packageName);
          return (
            <button
              className={`app-card ${selected ? "is-selected" : ""}`}
              key={app.packageName}
              aria-pressed={selected}
              onClick={() => onToggleApp(app)}
              disabled={saving || loading}
            >
              <AppAvatar app={app} index={index} />
              <span className="app-card-copy">
                <strong>{app.label}</strong>
                <small>{app.packageName}</small>
              </span>
              <span className={`app-toggle ${selected ? "checked" : ""}`}><span /></span>
            </button>
          );
        })}
        {!visibleApps.length && (
          <div className="no-results">No apps found matching “{search}”.</div>
        )}
      </div>

      <div className="apps-footer">
        <span><ShieldIcon /> Apps are protected locally on this device.</span>
        <button className="primary-button" onClick={onDone}>Done <ArrowIcon /></button>
      </div>
    </section>
  );
}
