export type AppInfo = {
  packageName: string;
  label: string;
};

export type NativeStatus = {
  accessibilityEnabled: boolean;
  pinConfigured: boolean;
  lockedPackages: string[];
};

export type ActivePage = "overview" | "apps";
