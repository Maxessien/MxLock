package com.max_essien.mxlock

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.content.pm.PackageManager
import android.text.InputType
import android.view.Gravity
import android.view.WindowManager
import android.view.inputmethod.EditorInfo
import android.widget.Button
import android.widget.EditText
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView

class LockActivity : Activity() {
  private lateinit var pinEntry: EditText
  private lateinit var message: TextView
  private var targetPackage = ""

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    targetPackage = intent.getStringExtra(EXTRA_PACKAGE_NAME).orEmpty()
    window.setStatusBarColor(Color.rgb(19, 20, 31))
    window.setNavigationBarColor(Color.rgb(19, 20, 31))
    window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
    setContentView(createLockScreen())
  }

  override fun onNewIntent(intent: android.content.Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    targetPackage = intent.getStringExtra(EXTRA_PACKAGE_NAME).orEmpty()
  }

  @Suppress("DEPRECATION")
  override fun onBackPressed() = Unit

  private fun createLockScreen(): LinearLayout {
    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      setPadding(dp(28), dp(24), dp(28), dp(24))
      background = GradientDrawable(
        GradientDrawable.Orientation.TL_BR,
        intArrayOf(Color.rgb(24, 24, 37), Color.rgb(35, 31, 57), Color.rgb(25, 27, 41)),
      )
    }

    val brand = TextView(this).apply {
      text = "mxlock"
      setTextColor(Color.rgb(188, 172, 255))
      textSize = 17f
      typeface = Typeface.create("sans-serif", Typeface.BOLD)
      gravity = Gravity.CENTER
      letterSpacing = 0.02f
    }
    root.addView(brand, centeredParams(bottom = 56))

    val lockIcon = TextView(this).apply {
      text = "⌑"
      textSize = 34f
      gravity = Gravity.CENTER
      setTextColor(Color.WHITE)
      background = roundRect(Color.rgb(115, 87, 205), dp(23).toFloat())
      elevation = dp(8).toFloat()
    }
    root.addView(lockIcon, centeredBox(dp(76), bottom = 23))

    val appName = TextView(this).apply {
      text = applicationLabel(targetPackage)
      setTextColor(Color.WHITE)
      textSize = 24f
      typeface = Typeface.create("sans-serif", Typeface.BOLD)
      gravity = Gravity.CENTER
    }
    root.addView(appName, centeredParams(bottom = 8))

    val subtitle = TextView(this).apply {
      text = "Take a moment for yourself."
      setTextColor(Color.rgb(177, 175, 192))
      textSize = 14f
      gravity = Gravity.CENTER
    }
    root.addView(subtitle, centeredParams(bottom = 34))

    pinEntry = EditText(this).apply {
      hint = "Enter your PIN"
      setHintTextColor(Color.rgb(143, 142, 160))
      setTextColor(Color.WHITE)
      textSize = 16f
      gravity = Gravity.CENTER
      inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
      imeOptions = EditorInfo.IME_ACTION_DONE
      isSingleLine = true
      letterSpacing = 0.16f
      background = roundRect(Color.rgb(48, 47, 66), dp(12).toFloat(), Color.rgb(77, 74, 101))
      setPadding(dp(16), dp(13), dp(16), dp(13))
      setOnEditorActionListener { _, actionId, _ ->
        if (actionId == EditorInfo.IME_ACTION_DONE) unlock()
        actionId == EditorInfo.IME_ACTION_DONE
      }
    }
    root.addView(pinEntry, centeredParams(width = MATCH_PARENT, bottom = 10))

    message = TextView(this).apply {
      text = "Your PIN stays private on this device."
      setTextColor(Color.rgb(166, 164, 182))
      textSize = 12f
      gravity = Gravity.CENTER
    }
    root.addView(message, centeredParams(bottom = 17))

    val unlockButton = Button(this).apply {
      text = "Unlock app"
      isAllCaps = false
      textSize = 15f
      typeface = Typeface.create("sans-serif", Typeface.BOLD)
      setTextColor(Color.WHITE)
      background = roundRect(Color.rgb(121, 94, 218), dp(12).toFloat())
      setOnClickListener { unlock() }
    }
    root.addView(unlockButton, centeredParams(width = MATCH_PARENT, height = 52))
    return root
  }

  private fun unlock() {
    val preferences = getSharedPreferences(MxLockPlugin.PREFERENCES, MODE_PRIVATE)
    val expectedHash = preferences.getString(MxLockPlugin.KEY_PIN_HASH, null)
    if (expectedHash == null || MxLockPlugin.hashPin(pinEntry.text.toString()) != expectedHash) {
      pinEntry.text.clear()
      message.text = "That PIN didn't match. Try again."
      message.setTextColor(Color.rgb(255, 151, 157))
      return
    }

    preferences.edit()
      .putString(MxLockPlugin.KEY_UNLOCKED_PACKAGE, targetPackage)
      .apply()
    setResult(Activity.RESULT_OK)
    finish()
  }

  private fun applicationLabel(packageName: String): String {
    if (packageName.isEmpty()) return "Protected app"
    return try {
      val application = packageManager.getApplicationInfo(packageName, 0)
      packageManager.getApplicationLabel(application).toString()
    } catch (_: PackageManager.NameNotFoundException) {
      packageName
    }
  }

  private fun roundRect(color: Int, radius: Float, stroke: Int? = null) =
    GradientDrawable().apply {
      setColor(color)
      cornerRadius = radius
      if (stroke != null) setStroke(dp(1), stroke)
    }

  private fun centeredParams(
    width: Int = WRAP_CONTENT,
    height: Int = WRAP_CONTENT,
    bottom: Int = 0,
  ) = LinearLayout.LayoutParams(width, height).apply {
    gravity = Gravity.CENTER_HORIZONTAL
    bottomMargin = dp(bottom)
  }

  private fun centeredBox(size: Int, bottom: Int) =
    centeredParams(size, size, bottom)

  private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()

  companion object {
    const val EXTRA_PACKAGE_NAME = "com.max_essien.mxlock.TARGET_PACKAGE"
    private const val MATCH_PARENT = LinearLayout.LayoutParams.MATCH_PARENT
    private const val WRAP_CONTENT = LinearLayout.LayoutParams.WRAP_CONTENT
  }
}
