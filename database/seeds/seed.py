"""Seed entry — prefer backend/seed.py; this path kept for docs compatibility."""

from __future__ import annotations

import runpy
from pathlib import Path

runpy.run_path(str(Path(__file__).resolve().parents[2] / "backend" / "seed.py"), run_name="__main__")
