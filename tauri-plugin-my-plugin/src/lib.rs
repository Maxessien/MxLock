use tauri::{
  plugin::{Builder, TauriPlugin},
  Manager, Runtime,
};

pub use models::*;

#[cfg(desktop)]
mod desktop;
#[cfg(mobile)]
mod mobile;

mod commands;
mod error;
mod models;

pub use error::{Error, Result};

#[cfg(desktop)]
use desktop::MyPlugin;
#[cfg(mobile)]
use mobile::MyPlugin;

/// Extensions to [`tauri::App`], [`tauri::AppHandle`] and [`tauri::Window`] to access the my-plugin APIs.
pub trait MyPluginExt<R: Runtime> {
  fn my_plugin(&self) -> &MyPlugin<R>;
}

impl<R: Runtime, T: Manager<R>> crate::MyPluginExt<R> for T {
  fn my_plugin(&self) -> &MyPlugin<R> {
    self.state::<MyPlugin<R>>().inner()
  }
}

/// Initializes the plugin.
pub fn init<R: Runtime>() -> TauriPlugin<R> {
  Builder::new("my-plugin")
    .invoke_handler(tauri::generate_handler![commands::ping])
    .setup(|app, api| {
      #[cfg(mobile)]
      let my_plugin = mobile::init(app, api)?;
      #[cfg(desktop)]
      let my_plugin = desktop::init(app, api)?;
      app.manage(my_plugin);
      Ok(())
    })
    .build()
}
