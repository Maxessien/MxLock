use serde::de::DeserializeOwned;
use tauri::{
  plugin::{PluginApi, PluginHandle},
  AppHandle, Runtime,
};

use crate::models::*;

#[cfg(target_os = "ios")]
tauri::ios_plugin_binding!(init_plugin_my_plugin);

// initializes the Kotlin or Swift plugin classes
pub fn init<R: Runtime, C: DeserializeOwned>(
  _app: &AppHandle<R>,
  api: PluginApi<R, C>,
) -> crate::Result<MyPlugin<R>> {
  #[cfg(target_os = "android")]
  let handle = api.register_android_plugin("com.plugin.mxlock", "ExamplePlugin")?;
  #[cfg(target_os = "ios")]
  let handle = api.register_ios_plugin(init_plugin_my_plugin)?;
  Ok(MyPlugin(handle))
}

/// Access to the my-plugin APIs.
pub struct MyPlugin<R: Runtime>(PluginHandle<R>);

impl<R: Runtime> MyPlugin<R> {
  pub fn ping(&self, payload: PingRequest) -> crate::Result<PingResponse> {
    self
      .0
      .run_mobile_plugin("ping", payload)
      .map_err(Into::into)
  }
}
