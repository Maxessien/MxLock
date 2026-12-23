import { useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { sampleApps } from "../data/sampleApps";
import type { AppInfo, NativeStatus } from "../types/app";

function isAndroidApp() {
  return (
    typeof window !== "undefined" &&
    navigator.userAgent.toLowerCase().includes("android") &&
    Boolean(
      (window as Window & { __TAURI_INTERNALS__?: unknown })
        .__TAURI_INTERNALS__,
    )
  );
}

export function useLockSettings() {
  const [apps, setApps] = useState<AppInfo[]>(sampleApps);
  const [lockedPackages, setLockedPackages] = useState<string[]>([]);
  const [accessibilityEnabled, setAccessibilityEnabled] = useState(false);
  const [pinConfigured, setPinConfigured] = useState(false);
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const android = isAndroidApp();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (android) {
        try {
          const [status, result] = await Promise.all([
            invoke<NativeStatus>("plugin:mxlock|get_status"),
            invoke<{ apps: AppInfo[] }>("plugin:mxlock|get_installed_apps"),
          ]);
          if (!cancelled) {
            setAccessibilityEnabled(status.accessibilityEnabled);
            setPinConfigured(status.pinConfigured);
            setLockedPackages(status.lockedPackages);
            setApps(result.apps.length > 0 ? result.apps : sampleApps);
          }
        } catch {
          if (!cancelled) {
            setNotice("Couldn't load Android app data. Reopen the app and try again.");
          }
        }
      } else {
        const stored = localStorage.getItem("mxlock-settings");
        if (stored) {
          try {
            const settings = JSON.parse(stored) as {
              lockedPackages?: string[];
              pinConfigured?: boolean;
            };
            setLockedPackages(settings.lockedPackages ?? []);
            setPinConfigured(settings.pinConfigured ?? false);
          } catch {
            localStorage.removeItem("mxlock-settings");
          }
        }
      }

      if (!cancelled) setLoading(false);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [android]);

  useEffect(() => {
    if (!android) return;

    const refreshStatus = () => {
      if (document.visibilityState !== "visible") return;
      void invoke<NativeStatus>("plugin:mxlock|get_status")
        .then((status) => {
          setAccessibilityEnabled(status.accessibilityEnabled);
          setPinConfigured(status.pinConfigured);
          setLockedPackages(status.lockedPackages);
        })
        .catch(() => setNotice("Couldn't refresh Android protection status."));
    };

    document.addEventListener("visibilitychange", refreshStatus);
    return () => document.removeEventListener("visibilitychange", refreshStatus);
  }, [android]);

  const lockedApps = useMemo(
    () => apps.filter((app) => lockedPackages.includes(app.packageName)),
    [apps, lockedPackages],
  );

  async function persistConfiguration(nextPackages: string[], nextPin = pin) {
    setSaving(true);
    setNotice("");
    try {
      const nextPinConfigured =
        nextPin.length >= 4 || (nextPin.length === 0 && pinConfigured);

      if (android) {
        await invoke("plugin:mxlock|save_configuration", {
          packages: nextPackages,
          pin: nextPin,
        });
      } else {
        localStorage.setItem(
          "mxlock-settings",
          JSON.stringify({
            lockedPackages: nextPackages,
            pinConfigured: nextPinConfigured,
          }),
        );
      }

      setLockedPackages(nextPackages);
      setPinConfigured(nextPinConfigured);
      setPin(nextPin);
      setNotice("Your settings are saved.");
      return true;
    } catch {
      setNotice("Couldn't save your settings. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function toggleApp(app: AppInfo) {
    const nextPackages = lockedPackages.includes(app.packageName)
      ? lockedPackages.filter((packageName) => packageName !== app.packageName)
      : [...lockedPackages, app.packageName];
    await persistConfiguration(nextPackages);
  }

  async function openAccessibilitySettings() {
    if (!android) {
      setNotice("Accessibility access can be enabled from Android Settings on your device.");
      return;
    }

    try {
      await invoke("plugin:mxlock|open_accessibility_settings");
    } catch {
      setNotice("Couldn't open Accessibility settings. Find mxlock under Android Settings → Accessibility.");
    }
  }

  return {
    android,
    apps,
    accessibilityEnabled,
    lockedPackages,
    lockedApps,
    pinConfigured,
    loading,
    saving,
    notice,
    setNotice,
    persistConfiguration,
    toggleApp,
    openAccessibilitySettings,
  };
}
