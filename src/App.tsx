import { useState } from "react";
import { AppHeader } from "./components/AppHeader";
import { AppSidebar } from "./components/AppSidebar";
import { PinDialog } from "./components/PinDialog";
import { AppsPage } from "./pages/AppsPage";
import { OverviewPage } from "./pages/OverviewPage";
import { useLockSettings } from "./hooks/useLockSettings";
import type { ActivePage } from "./types/app";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState<ActivePage>("overview");
  const [pinDialogOpen, setPinDialogOpen] = useState(false);
  const settings = useLockSettings();
  const protectionReady =
    settings.accessibilityEnabled &&
    settings.pinConfigured &&
    settings.lockedPackages.length > 0;

  return (
    <div className="app-shell">
      <AppSidebar
        activePage={activePage}
        lockedAppCount={settings.lockedPackages.length}
        onNavigate={setActivePage}
      />
      <main className="main-content">
        <AppHeader
          activePage={activePage}
          onHelp={() =>
            settings.setNotice(
              "Choose apps to protect, set a PIN, then enable mxlock in Accessibility settings.",
            )
          }
        />
        <div className="page-content">
          {settings.notice && (
            <div className="notice" role="status">
              <span>{settings.notice}</span>
              <button
                aria-label="Dismiss notification"
                onClick={() => settings.setNotice("")}
              >
                ×
              </button>
            </div>
          )}

          {activePage === "overview" ? (
            <OverviewPage
              lockedApps={settings.lockedApps}
              lockedAppCount={settings.lockedPackages.length}
              pinConfigured={settings.pinConfigured}
              accessibilityEnabled={settings.accessibilityEnabled}
              protectionReady={protectionReady}
              onChooseApps={() => setActivePage("apps")}
              onSetPin={() => setPinDialogOpen(true)}
              onEnableAccessibility={() => void settings.openAccessibilitySettings()}
            />
          ) : (
            <AppsPage
              apps={settings.apps}
              lockedPackages={settings.lockedPackages}
              loading={settings.loading}
              saving={settings.saving}
              android={settings.android}
              onToggleApp={(app) => void settings.toggleApp(app)}
              onDone={() => setActivePage("overview")}
            />
          )}
        </div>
      </main>

      {pinDialogOpen && (
        <PinDialog
          configured={settings.pinConfigured}
          saving={settings.saving}
          onClose={() => setPinDialogOpen(false)}
          onSave={(pin) => settings.persistConfiguration(settings.lockedPackages, pin)}
        />
      )}
    </div>
  );
}

export default App;
