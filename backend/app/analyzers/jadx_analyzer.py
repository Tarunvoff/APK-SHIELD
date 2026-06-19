"""
APKShield AI — JADX Analyzer
Java/Kotlin decompilation for static code analysis
"""
import asyncio
import logging
import os
from pathlib import Path

logger = logging.getLogger(__name__)


class JADXAnalyzer:
    def __init__(self, apk_path: str, output_dir: str):
        self.apk_path = apk_path
        self.output_dir = output_dir
        self.jadx_dir = os.path.join(output_dir, "jadx_output")

    async def run(self) -> dict:
        """Run JADX decompilation."""
        logger.info(f"[JADX] Decompiling: {self.apk_path}")
        try:
            await self._decompile()
            java_files = self._count_files(".java")
            kt_files = self._count_files(".kt")
            logger.info(f"[JADX] Done. Java: {java_files}, Kotlin: {kt_files}")
            return {
                "tool": "jadx",
                "jadx_dir": self.jadx_dir,
                "java_files": java_files,
                "kotlin_files": kt_files,
                "success": True,
                "findings": [],
            }
        except Exception as e:
            logger.error(f"[JADX] Error: {e}")
            return {
                "tool": "jadx",
                "jadx_dir": self.jadx_dir,
                "success": False,
                "error": str(e),
                "findings": [],
            }

    async def _decompile(self):
        """Execute JADX CLI decompilation."""
        os.makedirs(self.jadx_dir, exist_ok=True)
        cmd = [
            "jadx",
            "--output-dir", self.jadx_dir,
            "--threads-count", "4",
            "--deobf",
            "--show-bad-code",
            self.apk_path,
        ]
        proc = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=600)
        if proc.returncode not in (0, 1):  # JADX exits 1 on warnings
            raise RuntimeError(f"JADX failed: {stderr.decode()[:500]}")

    def _count_files(self, ext: str) -> int:
        count = 0
        for _, _, files in os.walk(self.jadx_dir):
            count += sum(1 for f in files if f.endswith(ext))
        return count
