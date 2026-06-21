/**
 * APKShield AI — Phase 2 Frida Hook Script
 * Hardcoded hooks for banking trojan demo analysis.
 *
 * Usage:
 *   Loaded automatically by frida_runner.py via frida.load_script()
 *   Do NOT run directly. This is not a standalone script.
 *
 * Hooks (6 total):
 *   1. AccessibilityService.performGlobalAction  — overlay/automation abuse
 *   2. ViewGroup.addView                         — screen overlay detection
 *   3. SmsManager.sendTextMessage               — OTP interception
 *   4. ClipboardManager.getPrimaryClip          — clipboard harvesting
 *   5. DexClassLoader.loadClass                 — dynamic code loading
 *   6. OkHttp3 Request.Builder.url / HttpURLConnection.setURL — C2 network calls
 *
 * Each send() payload schema:
 *   { hook, args, severity, fraud_signal }
 */

Java.perform(function () {

  // ── Helper: safe send wrapper ────────────────────────────────────────────
  function safeSend(payload) {
    try {
      send(payload);
    } catch (e) {
      console.error("[Frida] send() failed: " + e.message);
    }
  }

  // ── 1. AccessibilityService.performGlobalAction ──────────────────────────
  try {
    var AccessibilityService = Java.use("android.accessibilityservice.AccessibilityService");
    AccessibilityService.performGlobalAction.implementation = function (action) {
      safeSend({
        hook: "AccessibilityService.performGlobalAction",
        args: {
          action: action,
          action_name: _accessibilityActionName(action)
        },
        severity: "HIGH",
        fraud_signal: "App is programmatically performing global UI actions via Accessibility API — commonly used by banking trojans to auto-tap overlays, grant permissions, or dismiss security dialogs without user consent."
      });
      return this.performGlobalAction(action);
    };
    console.log("[Frida] ✓ Hook 1: AccessibilityService.performGlobalAction");
  } catch (e) {
    console.error("[Frida] ✗ Hook 1 failed: " + e.message);
  }

  function _accessibilityActionName(action) {
    var names = {
      1: "GLOBAL_ACTION_BACK",
      2: "GLOBAL_ACTION_HOME",
      3: "GLOBAL_ACTION_RECENTS",
      4: "GLOBAL_ACTION_NOTIFICATIONS",
      16: "GLOBAL_ACTION_TAKE_SCREENSHOT"
    };
    return names[action] || ("UNKNOWN_ACTION_" + action);
  }

  // ── 2. ViewGroup.addView — TYPE_APPLICATION_OVERLAY detection ───────────
  try {
    var ViewGroup = Java.use("android.view.ViewGroup");
    ViewGroup.addView.overload("android.view.View").implementation = function (view) {
      var isOverlay = false;
      try {
        var params = view.getLayoutParams();
        if (params !== null) {
          // TYPE_APPLICATION_OVERLAY = 2038, TYPE_SYSTEM_ALERT = 2003
          var layoutType = params.type.value;
          isOverlay = (layoutType === 2038 || layoutType === 2003);
        }
      } catch (e) { /* params may not be WindowManager.LayoutParams */ }

      if (isOverlay) {
        safeSend({
          hook: "ViewGroup.addView",
          args: {
            view_class: view.getClass().getName(),
            isOverlay: true,
            layout_type: "TYPE_APPLICATION_OVERLAY"
          },
          severity: "HIGH",
          fraud_signal: "App is drawing a system-level overlay window (TYPE_APPLICATION_OVERLAY). This technique is used by banking trojans to display fake login screens on top of legitimate banking apps to capture credentials."
        });
      }
      return this.addView(view);
    };
    console.log("[Frida] ✓ Hook 2: ViewGroup.addView");
  } catch (e) {
    console.error("[Frida] ✗ Hook 2 failed: " + e.message);
  }

  // ── 3. SmsManager.sendTextMessage ────────────────────────────────────────
  try {
    var SmsManager = Java.use("android.telephony.SmsManager");
    SmsManager.sendTextMessage.implementation = function (
      destinationAddress, scAddress, text, sentIntent, deliveryIntent
    ) {
      var textPreview = text ? text.substring(0, 100) : "(null)";
      safeSend({
        hook: "SmsManager.sendTextMessage",
        args: {
          destination: destinationAddress,
          text_preview: textPreview,
          has_text: text !== null
        },
        severity: "HIGH",
        fraud_signal: "App is sending an SMS without user action. Banking trojans forward OTP codes to attacker-controlled numbers or C2 servers to facilitate account takeover."
      });
      return this.sendTextMessage(destinationAddress, scAddress, text, sentIntent, deliveryIntent);
    };
    console.log("[Frida] ✓ Hook 3: SmsManager.sendTextMessage");
  } catch (e) {
    console.error("[Frida] ✗ Hook 3 failed: " + e.message);
  }

  // ── 4. ClipboardManager.getPrimaryClip ───────────────────────────────────
  try {
    var ClipboardManager = Java.use("android.content.ClipboardManager");
    ClipboardManager.getPrimaryClip.implementation = function () {
      safeSend({
        hook: "ClipboardManager.getPrimaryClip",
        args: {
          clipboard_accessed: true
        },
        severity: "MEDIUM",
        fraud_signal: "App accessed clipboard contents. Credential-stealing malware reads clipboard to capture OTPs, passwords, or crypto wallet addresses that users copy-paste."
      });
      return this.getPrimaryClip();
    };
    console.log("[Frida] ✓ Hook 4: ClipboardManager.getPrimaryClip");
  } catch (e) {
    console.error("[Frida] ✗ Hook 4 failed: " + e.message);
  }

  // ── 5. DexClassLoader.loadClass ───────────────────────────────────────────
  try {
    var DexClassLoader = Java.use("dalvik.system.DexClassLoader");
    DexClassLoader.loadClass.overload("java.lang.String").implementation = function (name) {
      safeSend({
        hook: "DexClassLoader.loadClass",
        args: {
          class_name: name
        },
        severity: "MEDIUM",
        fraud_signal: "App is dynamically loading a class from a DEX file at runtime. This is a known evasion technique — malicious code is loaded from a remote or hidden DEX to bypass static analysis and AV scanning."
      });
      return this.loadClass(name);
    };
    console.log("[Frida] ✓ Hook 5: DexClassLoader.loadClass");
  } catch (e) {
    console.error("[Frida] ✗ Hook 5 failed: " + e.message);
  }

  // ── 6. Network: OkHttp3 Request.Builder.url + HttpURLConnection fallback ─
  var networkHooked = false;

  try {
    var OkHttpBuilder = Java.use("okhttp3.Request$Builder");
    OkHttpBuilder.url.overload("java.lang.String").implementation = function (url) {
      safeSend({
        hook: "OkHttp3.Request.Builder.url",
        args: {
          url: url
        },
        severity: "LOW",
        fraud_signal: "App is making an HTTP/HTTPS request via OkHttp3. Monitoring for C2 callbacks, exfiltration endpoints, or connections to suspicious domains."
      });
      return this.url(url);
    };
    networkHooked = true;
    console.log("[Frida] ✓ Hook 6a: OkHttp3.Request.Builder.url");
  } catch (e) {
    console.warn("[Frida] OkHttp3 not found, trying HttpURLConnection fallback: " + e.message);
  }

  if (!networkHooked) {
    try {
      var HttpURLConnection = Java.use("java.net.HttpURLConnection");
      HttpURLConnection.setURL.implementation = function (url) {
        safeSend({
          hook: "HttpURLConnection.setURL",
          args: {
            url: url ? url.toString() : "(null)"
          },
          severity: "LOW",
          fraud_signal: "App is configuring an HTTP connection (HttpURLConnection fallback). Monitoring for C2 callbacks, exfiltration, or suspicious network destinations."
        });
        return this.setURL(url);
      };
      console.log("[Frida] ✓ Hook 6b: HttpURLConnection.setURL (fallback)");
    } catch (e) {
      console.error("[Frida] ✗ Hook 6 (both OkHttp3 and HttpURLConnection) failed: " + e.message);
    }
  }

  console.log("[Frida] APKShield Phase 2 hooks loaded. Monitoring 6 interception points...");
});
