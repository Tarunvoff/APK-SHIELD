#!/usr/bin/env python3
"""
APKShield AI — Phase 2 Frida Runner
Attaches to an APK process, loads hooks.js, collects events, and POSTs to backend.

Usage:
    python frida_runner.py --package com.example.bank --analysis-id <uuid>
    python frida_runner.py --package com.example.bank --analysis-id <uuid> --timeout 120
    python frida_runner.py --package com.example.bank --analysis-id <uuid> --emulator

Requirements:
    pip install frida requests

Device setup:
    - USB device: ensure frida-server is running on device, adb is connected
    - Emulator: frida-server must listen on 0.0.0.0:27042
"""

import argparse
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

try:
    import frida
except ImportError:
    print("ERROR: frida not installed. Run: pip install frida")
    sys.exit(1)

try:
    import requests
except ImportError:
    print("ERROR: requests not installed. Run: pip install requests")
    sys.exit(1)

# ─── Constants ────────────────────────────────────────────────────────────────

BACKEND_URL = os.environ.get("APKSHIELD_BACKEND", "http://localhost:8000")
HOOKS_FILE = Path(__file__).parent / "hooks.js"
OUTPUT_FILE = Path(__file__).parent / "runtime_findings.jsonl"

collected_events: list[dict] = []
session = None
script = None


# ─── Event handler ────────────────────────────────────────────────────────────

def on_message(message, data):
    """Handle incoming Frida messages."""
    if message.get("type") == "send":
        payload = message.get("payload", {})
        # Add UTC timestamp
        payload["timestamp"] = datetime.now(timezone.utc).isoformat()
        collected_events.append(payload)

        # Pretty-print to stdout for live monitoring
        hook = payload.get("hook", "unknown")
        severity = payload.get("severity", "?")
        args = payload.get("args", {})
        fraud = payload.get("fraud_signal", "")
        print(
            f"  [{severity:6s}] {hook}\n"
            f"           args: {json.dumps(args, default=str)[:120]}\n"
            f"           ➤  {fraud[:100]}\n"
        )

    elif message.get("type") == "error":
        print(f"[Frida ERROR] {message.get('stack', message.get('description', ''))}")


# ─── Device helpers ───────────────────────────────────────────────────────────

def get_device(use_emulator: bool = False) -> "frida.core.Device":
    """Get Frida device: USB first, fallback to emulator remote."""
    if use_emulator:
        print("[Frida] Connecting to emulator via 127.0.0.1:27042 ...")
        return frida.get_remote_device("127.0.0.1:27042")

    try:
        device = frida.get_usb_device(timeout=5)
        print(f"[Frida] Connected to USB device: {device.name}")
        return device
    except frida.InvalidArgumentError:
        print("[Frida] No USB device found, trying emulator 127.0.0.1:27042 ...")
        return frida.get_remote_device("127.0.0.1:27042")


# ─── Cleanup / flush ─────────────────────────────────────────────────────────

def flush_and_post(analysis_id: str):
    """Write collected events to JSONL and POST to backend."""
    count = len(collected_events)
    print(f"\n[Runner] Collected {count} hook events. Flushing...")

    # Write JSONL
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        for event in collected_events:
            f.write(json.dumps(event, default=str) + "\n")
    print(f"[Runner] Written to {OUTPUT_FILE}")

    # POST to backend
    url = f"{BACKEND_URL}/api/v1/analysis/{analysis_id}/runtime-findings"
    try:
        resp = requests.post(url, json=collected_events, timeout=30)
        resp.raise_for_status()
        data = resp.json()
        print(f"[Runner] ✓ Posted {data.get('count', count)} events to backend: {url}")
    except requests.exceptions.RequestException as e:
        print(f"[Runner] ✗ Failed to POST to backend: {e}")
        print(f"[Runner]   Events saved locally at: {OUTPUT_FILE}")
        print(f"[Runner]   Retry with: python ingest_network.py --analysis-id {analysis_id} --file {OUTPUT_FILE}")


# ─── Main ────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="APKShield Phase 2 — Frida hook runner for banking trojan analysis"
    )
    parser.add_argument("--package", required=True, help="Target APK package name (e.g. com.example.bank)")
    parser.add_argument("--analysis-id", required=True, help="APKShield analysis UUID")
    parser.add_argument("--timeout", type=int, default=120, help="Auto-stop after N seconds (default: 120)")
    parser.add_argument("--emulator", action="store_true", help="Force emulator connection (127.0.0.1:27042)")
    args = parser.parse_args()

    if not HOOKS_FILE.exists():
        print(f"[Runner] ERROR: hooks.js not found at {HOOKS_FILE}")
        sys.exit(1)

    hooks_source = HOOKS_FILE.read_text(encoding="utf-8")

    print(f"""
╔══════════════════════════════════════════════════════════════╗
║          APKShield AI — Phase 2 Frida Runner                ║
╠══════════════════════════════════════════════════════════════╣
║  Package    : {args.package:<46} ║
║  Analysis   : {args.analysis_id:<46} ║
║  Timeout    : {str(args.timeout) + 's':<46} ║
║  Backend    : {BACKEND_URL:<46} ║
╚══════════════════════════════════════════════════════════════╝
Press Ctrl+C to stop early and flush events.
""")

    try:
        device = get_device(use_emulator=args.emulator)
    except Exception as e:
        print(f"[Runner] ERROR: Could not connect to device/emulator: {e}")
        sys.exit(1)

    try:
        print(f"[Frida] Attaching to process: {args.package} ...")
        proc = device.attach(args.package)
    except frida.ProcessNotFoundError:
        print(f"[Runner] ERROR: Process '{args.package}' not found. Is the app running?")
        sys.exit(1)
    except Exception as e:
        print(f"[Runner] ERROR: Could not attach to process: {e}")
        sys.exit(1)

    script_obj = proc.create_script(hooks_source)
    script_obj.on("message", on_message)
    script_obj.load()
    print("[Frida] Hooks loaded. Monitoring events...\n")

    try:
        import signal
        import time

        def _timeout_handler(signum, frame):
            print(f"\n[Runner] Timeout ({args.timeout}s) reached.")
            raise KeyboardInterrupt

        signal.signal(signal.SIGALRM, _timeout_handler) if hasattr(signal, "SIGALRM") else None
        if hasattr(signal, "SIGALRM"):
            signal.alarm(args.timeout)

        # On Windows, implement timeout via a simple countdown
        if sys.platform == "win32":
            import threading
            stop_event = threading.Event()

            def _auto_stop():
                stop_event.wait(args.timeout)
                if not stop_event.is_set():
                    print(f"\n[Runner] Auto-stop after {args.timeout}s.")
                    os.kill(os.getpid(), 2)  # SIGINT

            t = threading.Thread(target=_auto_stop, daemon=True)
            t.start()

        sys.stdin.read()  # Block until Ctrl+C

    except KeyboardInterrupt:
        print("\n[Runner] Stopping...")
    finally:
        try:
            script_obj.unload()
            proc.detach()
        except Exception:
            pass
        flush_and_post(args.analysis_id)


if __name__ == "__main__":
    main()
