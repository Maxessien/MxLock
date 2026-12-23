package com.max_essien.mxlock

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.view.accessibility.AccessibilityEvent

class AppLockAccessibilityService : AccessibilityService() {
  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    if (event == null) return
    if (
      event.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED &&
      event.eventType != AccessibilityEvent.TYPE_WINDOWS_CHANGED
    ) return

    val packageName = event.packageName?.toString() ?: return
    if (packageName == applicationContext.packageName) return

    val preferences = getSharedPreferences(MxLockPlugin.PREFERENCES, MODE_PRIVATE)
    val unlockedPackage = preferences.getString(MxLockPlugin.KEY_UNLOCKED_PACKAGE, null)
    if (unlockedPackage != null && unlockedPackage != packageName) {
      preferences.edit().remove(MxLockPlugin.KEY_UNLOCKED_PACKAGE).apply()
    }

    val pinHash = preferences.getString(MxLockPlugin.KEY_PIN_HASH, null)
    val protectedPackages = preferences.getStringSet(
      MxLockPlugin.KEY_LOCKED_PACKAGES,
      emptySet(),
    ).orEmpty()
    if (pinHash.isNullOrEmpty() || packageName !in protectedPackages) return

    if (unlockedPackage == packageName) return

    startActivity(
      Intent(this, LockActivity::class.java)
        .putExtra(LockActivity.EXTRA_PACKAGE_NAME, packageName)
        .addFlags(
          Intent.FLAG_ACTIVITY_NEW_TASK or
            Intent.FLAG_ACTIVITY_SINGLE_TOP or
            Intent.FLAG_ACTIVITY_EXCLUDE_FROM_RECENTS,
        ),
    )
  }

  override fun onInterrupt() = Unit
}
