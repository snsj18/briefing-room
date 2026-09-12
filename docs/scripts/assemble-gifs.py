#!/usr/bin/env python3
"""Assemble PNG frame folders into optimized looping GIFs."""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "gifs"
OUT = Path(__file__).resolve().parent.parent / "screenshots"

JOBS = [
    ("frames-01-briefing-el", "01-briefing.gif", 180, 720),
    ("frames-02-evidence", "02-evidence.gif", 160, 720),
    ("frames-03-scenario", "03-scenario.gif", 140, 720),
    ("frames-04-factbot", "04-factbot.gif", 160, 420),
    ("frames-05-portfolio", "05-portfolio.gif", 180, 960),
]


def load_frames(folder: Path, max_width: int) -> list[Image.Image]:
    files = sorted(folder.glob("f*.png"))
    if not files:
        raise SystemExit(f"No frames in {folder}")
    frames: list[Image.Image] = []
    for f in files:
        im = Image.open(f).convert("RGBA")
        if im.width > max_width:
            ratio = max_width / im.width
            im = im.resize((max_width, int(im.height * ratio)), Image.Resampling.LANCZOS)
        # quantize per-frame for smaller GIF
        frames.append(im.convert("P", palette=Image.Palette.ADAPTIVE, colors=128))
    return frames


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for folder_name, out_name, duration_ms, max_width in JOBS:
        folder = ROOT / folder_name
        if not folder.exists():
            # fallback to non-el briefing frames
            if folder_name == "frames-01-briefing-el":
                folder = ROOT / "frames-01-briefing"
            if not folder.exists():
                print(f"skip missing {folder_name}")
                continue
        frames = load_frames(folder, max_width)
        out_path = OUT / out_name
        frames[0].save(
            out_path,
            save_all=True,
            append_images=frames[1:],
            duration=duration_ms,
            loop=0,
            optimize=True,
            disposal=2,
        )
        size_kb = out_path.stat().st_size / 1024
        print(f"wrote {out_path.name} ({len(frames)} frames, {size_kb:.0f} KB)")


if __name__ == "__main__":
    main()
