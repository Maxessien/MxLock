import type { AppInfo } from "../types/app";
import { ShieldIcon } from "./icons/Icons";

const colors = ["lavender", "peach", "mint", "blue", "rose", "lemon"];

export function AppAvatar({ app, index }: { app: AppInfo; index: number }) {
  const color = colors[index % colors.length];
  return <span className={`app-avatar ${color}`}>{app.label.slice(0, 1).toUpperCase()}</span>;
}

export function AppRow({ app }: { app: AppInfo }) {
  const colorIndex = Math.abs(
    app.label.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0),
  );
  return (
    <div className="protected-app-row">
      <AppAvatar app={app} index={colorIndex} />
      <span>{app.label}</span>
      <span className="row-shield"><ShieldIcon /></span>
    </div>
  );
}
