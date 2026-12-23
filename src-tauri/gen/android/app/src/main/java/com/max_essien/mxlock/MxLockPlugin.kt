package com.max_essien.mxlock

import android.app.Activity
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.provider.Settings
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import org.json.JSONArray
import org.json.JSONObject
import java.security.MessageDigest

@InvokeArg
internal class SaveConfigurationArgs {
  var packages: ArrayList<String> = arrayListOf()
  var pin: String = ""
}

@TauriPlugin
class MxLockPlugin(private val activity: Activity) : Plugin(activity) {
  @Command
  fun getStatus(invoke: Invoke) {
    val preferences = activity.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)
    val result = JSObject()
    result.put("accessibilityEnabled", isAccessibilityEnabled(activity))
    result.put("pinConfigured", !preferences.getString(KEY_PIN_HASH, null).isNullOrEmpty())
    result.put("lockedPackages", JSONArray(preferences.getStringSet(KEY_LOCKED_PACKAGES, emptySet())))
    invoke.resolve(result)
  }

  @Command
  fun getInstalledApps(invoke: Invoke) {
    val launchIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
    val apps = activity.packageManager.queryIntentActivities(launchIntent, 0)
      .asSequence()
      .filter { it.activityInfo.packageName != activity.packageName }
      .distinctBy { it.activityInfo.packageName }
      .map { info ->
        JSONObject()
          .put("packageName", info.activityInfo.packageName)
          .put("label", info.loadLabel(activity.packageManager).toString())
      }
      .sortedBy { it.optString("label").lowercase() }
    val result = JSObject()
    result.put("apps", JSONArray().apply { apps.forEach { put(it) } })
    invoke.resolve(result)
  }

  @Command
  fun getPendingLock(invoke: Invoke) {
    val preferences = activity.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)
    val pendingLock = preferences.getString("pending_lock", null)
    val result = JSObject()
    result.put("pendingLock", pendingLock)
    invoke.resolve(result)
  }

  @Command
  fun clearPendingLock(invoke: Invoke) {
    val preferences = activity.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)
    preferences.edit().remove("pending_lock").apply()
    invoke.resolve()
  }

  @Command
  fun saveConfiguration(invoke: Invoke) {
    val args = invoke.parseArgs(SaveConfigurationArgs::class.java)
    if (args.pin.isNotEmpty() && !args.pin.matches(Regex("^\\d{4,8}$"))) {
      invoke.reject("PIN must contain 4 to 8 digits")
      return
    }

    val preferences = activity.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)
    val editor = preferences.edit()
      .putStringSet(KEY_LOCKED_PACKAGES, args.packages.toSet())
    if (args.pin.isNotEmpty()) {
      editor.putString(KEY_PIN_HASH, hashPin(args.pin))
    }
    editor.apply()

    val result = JSObject()
    result.put("saved", true)
    invoke.resolve(result)
  }

  @Command
  fun openAccessibilitySettings(invoke: Invoke) {
    activity.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
    val result = JSObject()
    result.put("opened", true)
    invoke.resolve(result)
  }

  companion object {
    const val PREFERENCES = "mxlock_preferences"
    const val KEY_LOCKED_PACKAGES = "locked_packages"
    const val KEY_PIN_HASH = "pin_hash"
    const val KEY_UNLOCKED_PACKAGE = "unlocked_package"

    fun hashPin(pin: String): String {
      val bytes = MessageDigest.getInstance("SHA-256").digest(pin.toByteArray())
      return bytes.joinToString("") { byte -> "%02x".format(byte.toInt() and 0xff) }
    }

    private fun isAccessibilityEnabled(context: Context): Boolean {
      val enabledServices = Settings.Secure.getString(
        context.contentResolver,
        Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
      ) ?: return false
      val serviceName = ComponentName(context, AppLockAccessibilityService::class.java)
        .flattenToString()
      return enabledServices.split(':').any { it.equals(serviceName, ignoreCase = true) }
    }
  }
}
