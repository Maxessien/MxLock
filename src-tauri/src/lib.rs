// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg(target_os = "android")]
mod android_lock {
    use serde::{Deserialize, Serialize};
    use tauri::{
        AppHandle, Runtime,
        plugin::{Builder, PluginHandle, TauriPlugin},
        State,
    };

    struct AndroidLockHandle<R: Runtime>(PluginHandle<R>);

    #[derive(Deserialize, Serialize)]
    #[serde(rename_all = "camelCase")]
    struct AppStatus {
        accessibility_enabled: bool,
        pin_configured: bool,
        locked_packages: Vec<String>,
    }

    #[derive(Deserialize, Serialize)]
    #[serde(rename_all = "camelCase")]
    struct InstalledApp {
        package_name: String,
        label: String,
    }

    #[derive(Deserialize)]
    struct InstalledApps {
        apps: Vec<InstalledApp>,
    }

    #[derive(Serialize)]
    #[serde(rename_all = "camelCase")]
    struct SaveConfiguration {
        packages: Vec<String>,
        pin: String,
    }

    #[tauri::command]
    async fn get_status<R: Runtime>(
        app: AppHandle<R>,
        bridge: State<'_, AndroidLockHandle<R>>,
    ) -> Result<AppStatus, String> {
        let _ = app;
        bridge
            .0
            .run_mobile_plugin("getStatus", ())
            .map_err(|error| error.to_string())
    }

    #[tauri::command]
    async fn get_installed_apps<R: Runtime>(
        app: AppHandle<R>,
        bridge: State<'_, AndroidLockHandle<R>>,
    ) -> Result<InstalledApps, String> {
        let _ = app;
        bridge
            .0
            .run_mobile_plugin("getInstalledApps", ())
            .map_err(|error| error.to_string())
    }

    #[tauri::command]
    async fn save_configuration<R: Runtime>(
        app: AppHandle<R>,
        bridge: State<'_, AndroidLockHandle<R>>,
        packages: Vec<String>,
        pin: String,
    ) -> Result<(), String> {
        let _ = app;
        bridge
            .0
            .run_mobile_plugin::<serde_json::Value>(
                "saveConfiguration",
                SaveConfiguration { packages, pin },
            )
            .map(|_| ())
            .map_err(|error| error.to_string())
    }

    #[tauri::command]
    async fn open_accessibility_settings<R: Runtime>(
        app: AppHandle<R>,
        bridge: State<'_, AndroidLockHandle<R>>,
    ) -> Result<(), String> {
        let _ = app;
        bridge
            .0
            .run_mobile_plugin::<serde_json::Value>("openAccessibilitySettings", ())
            .map(|_| ())
            .map_err(|error| error.to_string())
    }

    pub fn init<R: Runtime>() -> TauriPlugin<R> {
        Builder::new("mxlock")
            .invoke_handler(tauri::generate_handler![
                get_status,
                get_installed_apps,
                save_configuration,
                open_accessibility_settings
            ])
            .setup(|app, api| {
                let handle =
                    api.register_android_plugin("com.max_essien.mxlock", "MxLockPlugin")?;
                app.manage(AndroidLockHandle(handle));
                Ok(())
            })
            .build()
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet]);

    #[cfg(target_os = "android")]
    let builder = builder.plugin(android_lock::init());

    builder
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
