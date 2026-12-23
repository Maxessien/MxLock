import type { ActivePage } from "../types/app";
import { HelpIcon } from "./icons/Icons";

type AppHeaderProps = {
  activePage: ActivePage;
  onHelp: () => void;
};

export function AppHeader({ activePage, onHelp }: AppHeaderProps) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        Workspace <span>/</span> {activePage === "overview" ? "Overview" : "Protected apps"}
      </div>
      <div className="topbar-right">
        <span className="device-label"><span className="device-dot" /> This device</span>
        <button className="icon-button" aria-label="Help" onClick={onHelp}>
          <HelpIcon />
        </button>
      </div>
    </header>
  );
}
