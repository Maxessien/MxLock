import type { AppInfo } from "../types/app";
import { AppRow } from "../components/AppAvatar";
import { SetupStep } from "../components/SetupStep";
import {
  AccessibilityIcon,
  AppsIcon,
  ArrowIcon,
  KeyIcon,
  LockIcon,
  ShieldIcon,
} from "../components/icons/Icons";

type OverviewPageProps = {
  lockedApps: AppInfo[];
  lockedAppCount: number;
  pinConfigured: boolean;
  accessibilityEnabled: boolean;
  protectionReady: boolean;
  onChooseApps: () => void;
  onSetPin: () => void;
  onEnableAccessibility: () => void;
};

export function OverviewPage({
  lockedApps,
  lockedAppCount,
  pinConfigured,
  accessibilityEnabled,
  protectionReady,
  onChooseApps,
  onSetPin,
  onEnableAccessibility,
}: OverviewPageProps) {
  const completedSteps = [
    pinConfigured,
    lockedAppCount > 0,
    accessibilityEnabled,
  ].filter(Boolean).length;

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR PERSONAL APP LOCK</div>
          <h1>Good to have you here.</h1>
          <p className="page-description">A little extra privacy for the apps that matter to you.</p>
        </div>
        <div className={`protection-pill ${protectionReady ? "ready" : ""}`}>
          <span className="status-dot" />
          {protectionReady ? "Protection is on" : "Protection is not active"}
        </div>
      </div>

      <section className={`hero-card ${protectionReady ? "hero-active" : ""}`}>
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <div className="hero-copy">
          <span className="hero-kicker"><span className="sparkle">✦</span> YOUR SPACE, YOUR RULES</span>
          <h2>{protectionReady ? "Your apps are in good hands." : "Keep your private apps private."}</h2>
          <p>Pick the apps you want to protect. mxlock will ask for your PIN whenever someone opens them.</p>
          <button className="primary-button" onClick={onChooseApps}>
            {lockedAppCount ? "Manage protected apps" : "Choose apps to protect"}
            <ArrowIcon />
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-halo" />
          <div className="hero-shield"><ShieldIcon /></div>
          <div className="floating-lock"><LockIcon /></div>
          <div className="hero-spark spark-a">✦</div>
          <div className="hero-spark spark-b">✧</div>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <h2>Getting started</h2>
          <p>Three small steps to a more private phone.</p>
        </div>
        <span className="steps-complete">{completedSteps} of 3 complete</span>
      </div>

      <section className="setup-list">
        <SetupStep
          number="01"
          icon={<AppsIcon />}
          title="Choose the apps to protect"
          description={lockedAppCount ? `${lockedAppCount} ${lockedAppCount === 1 ? "app" : "apps"} selected` : "Pick from the apps installed on your device"}
          done={lockedAppCount > 0}
          action={lockedAppCount ? "Edit selection" : "Choose apps"}
          onClick={onChooseApps}
        />
        <SetupStep
          number="02"
          icon={<KeyIcon />}
          title="Create your unlock PIN"
          description={pinConfigured ? "Your PIN is ready to use" : "Choose a PIN that only you know"}
          done={pinConfigured}
          action={pinConfigured ? "Change PIN" : "Set a PIN"}
          onClick={onSetPin}
        />
        <SetupStep
          number="03"
          icon={<AccessibilityIcon />}
          title="Allow mxlock to detect app launches"
          description={accessibilityEnabled ? "Accessibility access is enabled" : "Needed to show the lock screen when an app opens"}
          done={accessibilityEnabled}
          action={accessibilityEnabled ? "Check settings" : "Enable access"}
          onClick={onEnableAccessibility}
        />
      </section>

      <section className="bottom-grid">
        <div className="panel lock-preview">
          <div className="panel-title">
            <div>
              <span className="panel-icon"><LockIcon /></span>
              <div><h3>Your lock screen</h3><p>A preview of the protection your apps will get.</p></div>
            </div>
            <span className="preview-label">PREVIEW</span>
          </div>
          <div className="mini-lock">
            <span className="mini-lock-emblem"><LockIcon /></span>
            <strong>Take a moment for yourself.</strong>
            <span>Enter your PIN to continue</span>
            <div className="pin-dots"><i /><i /><i /><i /></div>
            <div className="mini-key">1 <span>2</span> 3</div>
          </div>
        </div>
        <div className="panel protected-panel">
          <div className="panel-title">
            <div>
              <span className="panel-icon blue"><ShieldIcon /></span>
              <div>
                <h3>Protected apps</h3>
                <p>{lockedAppCount ? "Apps that ask for your PIN" : "Your selected apps appear here"}</p>
              </div>
            </div>
            <button className="text-action" onClick={onChooseApps}>Manage <ArrowIcon /></button>
          </div>
          {lockedApps.length ? (
            <div className="protected-list">
              {lockedApps.slice(0, 4).map((app) => (
                <AppRow key={app.packageName} app={app} />
              ))}
              {lockedApps.length > 4 && (
                <span className="more-apps">+{lockedApps.length - 4} more apps</span>
              )}
            </div>
          ) : (
            <div className="empty-protected">
              <span className="empty-icon"><AppsIcon /></span>
              <p>No apps protected yet</p>
              <button onClick={onChooseApps}>Choose your first apps <ArrowIcon /></button>
            </div>
          )}
        </div>
      </section>

      <footer className="page-footer">
        <span>Made for your peace of mind <span className="footer-heart">♥</span></span>
        <span>mxlock <span>·</span> Your data stays yours</span>
      </footer>
    </>
  );
}
