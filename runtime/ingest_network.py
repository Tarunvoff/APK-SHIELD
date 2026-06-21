#!/usr/bin/env python3
"""
APKShield AI — Phase 2 Network Events Ingester
Reads network_events.jsonl and POSTs to the APKShield backend.

Usage:
    python ingest_network.py --analysis-id <uuid>
    python ingest_network.py --analysis-id <uuid> --file /path/to/network_events.jsonl
    python ingest_network.py --analysis-id <uuid> --backend http://localhost:8000

Requirements:
    pip install requests
"""

import argparse
import json
import os
import sys
from pathlib import Path

try:
    import requests
except ImportError:
    print("ERROR: requests not installed. Run: pip install requests")
    sys.exit(1)

DEFAULT_FILE = Path(__file__).parent / "network_events.jsonl"
BACKEND_URL = os.environ.get("APKSHIELD_BACKEND", "http://localhost:8000")


def load_events(filepath: Path) -> list[dict]:
    """Read JSONL file and return list of event dicts."""
    if not filepath.exists():
        print(f"[Ingest] ERROR: File not found: {filepath}")
        sys.exit(1)

    events = []
    with open(filepath, "r", encoding="utf-8") as f:
        for i, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                events.append(json.loads(line))
            except json.JSONDecodeError as e:
                print(f"[Ingest] WARNING: Skipping malformed line {i}: {e}")

    return events


def post_events(events: list[dict], analysis_id: str, backend_url: str) -> bool:
    """POST events list to APKShield backend."""
    url = f"{backend_url}/api/v1/analysis/{analysis_id}/network-events"
    print(f"[Ingest] Posting {len(events)} events to: {url}")

    try:
        resp = requests.post(url, json=events, timeout=30)
        resp.raise_for_status()
        data = resp.json()
        print(f"[Ingest] ✓ Success: {data}")
        return True
    except requests.exceptions.HTTPError as e:
        print(f"[Ingest] ✗ HTTP error: {e.response.status_code} — {e.response.text[:200]}")
    except requests.exceptions.ConnectionError:
        print(f"[Ingest] ✗ Connection error — is the APKShield backend running at {backend_url}?")
    except requests.exceptions.Timeout:
        print(f"[Ingest] ✗ Request timed out after 30s")
    except Exception as e:
        print(f"[Ingest] ✗ Unexpected error: {e}")

    return False


def main():
    parser = argparse.ArgumentParser(
        description="APKShield Phase 2 — Ingest mitmproxy network captures to backend"
    )
    parser.add_argument("--analysis-id", required=True, help="APKShield analysis UUID")
    parser.add_argument(
        "--file",
        type=Path,
        default=DEFAULT_FILE,
        help=f"Path to network_events.jsonl (default: {DEFAULT_FILE})",
    )
    parser.add_argument(
        "--backend",
        default=BACKEND_URL,
        help=f"Backend URL (default: {BACKEND_URL}, or set APKSHIELD_BACKEND env var)",
    )
    args = parser.parse_args()

    print(f"""
[APKShield] Phase 2 Network Events Ingestor
  Analysis ID : {args.analysis_id}
  File        : {args.file}
  Backend     : {args.backend}
""")

    events = load_events(args.file)
    if not events:
        print("[Ingest] No events found in file. Nothing to POST.")
        sys.exit(0)

    suspicious_count = sum(1 for e in events if e.get("suspicious", False))
    print(f"[Ingest] Loaded {len(events)} events ({suspicious_count} flagged suspicious)")

    success = post_events(events, args.analysis_id, args.backend)
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
