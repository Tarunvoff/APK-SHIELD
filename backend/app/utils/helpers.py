"""
APKShield AI — Helper Utilities
"""
import asyncio
import hashlib
import os
import logging
from typing import Tuple

logger = logging.getLogger(__name__)


def format_file_size(size_in_bytes: int) -> str:
    """Format file size in bytes to a human-readable string (KB, MB, etc.)."""
    for unit in ["B", "KB", "MB", "GB"]:
        if size_in_bytes < 1024.0:
            return f"{size_in_bytes:.2f} {unit}"
        size_in_bytes /= 1024.0
    return f"{size_in_bytes:.2f} TB"


def compute_file_hashes(file_path: str) -> Tuple[str, str, str]:
    """Compute SHA256, MD5, and SHA1 hashes for a file on disk."""
    sha256 = hashlib.sha256()
    md5 = hashlib.md5()
    sha1 = hashlib.sha1()

    with open(file_path, "rb") as f:
        while chunk := f.read(8192):
            sha256.update(chunk)
            md5.update(chunk)
            sha1.update(chunk)

    return sha256.hexdigest(), md5.hexdigest(), sha1.hexdigest()


async def run_async_process(cmd: list[str], cwd: str = None) -> Tuple[int, str, str]:
    """Run an external command asynchronously, returning returncode, stdout, and stderr."""
    try:
        proc = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            cwd=cwd
        )
        stdout, stderr = await proc.communicate()
        return (
            proc.returncode or 0,
            stdout.decode(errors="replace"),
            stderr.decode(errors="replace")
        )
    except Exception as e:
        logger.error(f"Failed to run command {cmd}: {e}")
        return -1, "", str(e)
