"""
APKShield AI — Phase 2 mitmproxy Network Capture Addon

Usage:
    mitmdump -s network_capture.py --mode transparent
    mitmdump -s network_capture.py --listen-host 0.0.0.0 --listen-port 8080

    # Set device proxy: Settings > Wi-Fi > Proxy > Manual > host:8080
    # For emulator: adb shell settings put global http_proxy <host>:8080

Output:
    Appends captured events to network_events.jsonl in the same directory.
    Run ingest_network.py to POST to the APKShield backend.

Requirements:
    pip install mitmproxy
"""

import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Set
from urllib.parse import urlparse

from mitmproxy import http

# ─── Output file ─────────────────────────────────────────────────────────────

OUTPUT_FILE = Path(__file__).parent / "network_events.jsonl"

# ─── Suspicion rules ──────────────────────────────────────────────────────────

# Major CDN / analytics domains that are unlikely to be C2
BENIGN_DOMAINS: Set[str] = {
    "googleapis.com", "google.com", "gstatic.com", "googleusercontent.com",
    "firebase.google.com", "firebaseio.com", "crashlytics.com",
    "facebook.com", "fbcdn.net", "instagram.com",
    "amazon.com", "amazonaws.com", "cloudfront.net",
    "akamaiedge.net", "akamai.net", "akamaihd.net",
    "fastly.net", "cloudflare.com",
    "apple.com", "icloud.com",
    "microsoft.com", "azure.com",
    "cdn77.com", "jsdelivr.net", "unpkg.com",
    "segment.com", "mixpanel.com", "amplitude.com",
    "appsflyer.com", "branch.io",
    "sentry.io", "bugsnag.com",
    "adjust.com", "adjust.io",
    "sstatic.net", "stackexchange.com",
    "twitter.com", "t.co",
    "youtube.com", "ytimg.com",
    "whatsapp.com", "whatsapp.net",
    "openai.com", "anthropic.com",
}

# Suspicious URL path patterns
SUSPICIOUS_PATH_PATTERNS = re.compile(
    r"/(collect|upload|send|gate|panel|bot|cmd|command|c2|hook|exfil|steal|grab|log|token|"
    r"intercept|forward|relay|proxy|shell|payload|inject|drop|install|update\.php|gate\.php|"
    r"panel\.php|bot\.php|admin\.php|submit\.php)([/?#]|$)",
    re.IGNORECASE,
)

# IP address pattern (direct IP connections = suspicious)
IP_PATTERN = re.compile(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$")


def _is_cdn_domain(host: str) -> bool:
    """Check if host is a known benign CDN/analytics domain."""
    host_lower = host.lower().rstrip(".")
    for benign in BENIGN_DOMAINS:
        if host_lower == benign or host_lower.endswith("." + benign):
            return True
    return False


def _is_suspicious(method: str, host: str, path: str) -> bool:
    """Determine if this request is suspicious."""
    # Direct IP connections are always suspicious
    if IP_PATTERN.match(host):
        return True

    # Suspicious path patterns
    if SUSPICIOUS_PATH_PATTERNS.search(path):
        return True

    # POST to a non-CDN domain
    if method.upper() == "POST" and not _is_cdn_domain(host):
        return True

    return False


def _payload_shape(flow: http.HTTPFlow) -> str:
    """Determine the shape/type of the request body."""
    if not flow.request.content:
        return "empty"

    content_type = flow.request.headers.get("content-type", "").lower()

    if "application/json" in content_type:
        try:
            body = json.loads(flow.request.content)
            if isinstance(body, dict):
                return json.dumps(list(body.keys()))
            elif isinstance(body, list):
                return f"array[{len(body)}]"
            return "json_scalar"
        except Exception:
            return "json_invalid"

    if "application/x-www-form-urlencoded" in content_type:
        return "form"

    if "multipart/form-data" in content_type:
        return "multipart"

    return "binary"


# ─── mitmproxy Addon ─────────────────────────────────────────────────────────

class NetworkCapture:
    """mitmproxy addon to capture and log all HTTP/HTTPS traffic."""

    def response(self, flow: http.HTTPFlow):
        """Called after a response is received."""
        try:
            req = flow.request
            parsed = urlparse(req.pretty_url)

            host = parsed.hostname or req.host or ""
            path = parsed.path or "/"
            method = req.method.upper()
            url = req.pretty_url

            suspicious = _is_suspicious(method, host, path)
            payload_shape = _payload_shape(flow) if method in ("POST", "PUT", "PATCH") else "none"

            event = {
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "method": method,
                "url": url,
                "host": host,
                "path": path,
                "payload_shape": payload_shape,
                "content_length": int(req.headers.get("content-length", 0) or 0),
                "status_code": flow.response.status_code if flow.response else None,
                "suspicious": suspicious,
            }

            # Append to JSONL file
            with open(OUTPUT_FILE, "a", encoding="utf-8") as f:
                f.write(json.dumps(event) + "\n")

            # Print to mitmproxy console
            flag = "⚠ SUSPICIOUS" if suspicious else "  "
            print(f"{flag} [{method:6}] {host}{path[:80]} ({event['content_length']}B)")

        except Exception as e:
            # Never crash mitmproxy
            print(f"[NetworkCapture] Error capturing flow: {e}")

    def request(self, flow: http.HTTPFlow):
        """Optional: log requests before response (useful for timing)."""
        pass  # Full capture happens in response() for completeness


# ─── mitmproxy entry point ────────────────────────────────────────────────────

def load(loader):
    print(f"[APKShield NetworkCapture] Loaded. Writing to: {OUTPUT_FILE}")
    print("[APKShield NetworkCapture] Monitoring all HTTP/HTTPS traffic...")


addons = [NetworkCapture()]
