import type { ActivePage } from "../types/app";
import {
  AppsIcon,
  GridIcon,
  LockIcon,
  ShieldIcon,
} from "./icons/Icons";

type AppSidebarProps = {
  activePage: ActivePage;
  lockedAppCount: number;
  onNavigate: (page: ActivePage) => void;
};

export function AppSidebar({
  activePage,
  lockedAppCount,
  onNavigate,
}: AppSidebarProps) {
  return (
    <aside className="sidebar">
      <a
        className="brand"
        href="#"
        onClick={(event) => {
          event.preventDefault();
          onNavigate("overview");
        }}
      >
        <span className="brand-mark"><LockIcon /></span>
        <span>mxlock<span className="brand-period">.</span></span>
      </a>
      <div className="nav-label">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">
        <button
          className={`nav-item ${activePage === "overview" ? "active" : ""}`}
          onClick={() => onNavigate("overview")}
        >
          <GridIcon /> Overview
        </button>
        <button
          className={`nav-item ${activePage === "apps" ? "active" : ""}`}
          onClick={() => onNavigate("apps")}
        >
          <AppsIcon /> Protected apps
          {lockedAppCount > 0 && (
            <span className="nav-count">{lockedAppCount}</span>
          )}
        </button>
      </nav>
      <div className="sidebar-bottom">
        <div className="privacy-card">
          <span className="privacy-icon"><ShieldIcon /></span>
          <strong>Your privacy, first.</strong>
          <p>App activity stays on this device. mxlock never collects it.</p>
        </div>
        <div className="profile">
          <div className="profile-avatar">M</div>
          <div><strong>My device</strong><span>Personal workspace</span></div>
          <span className="online-dot" />
        </div>
      </div>
    </aside>
  );
}
