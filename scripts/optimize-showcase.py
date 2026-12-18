"""Create web-sized showcase films. Requires imageio-ffmpeg or FFMPEG_BINARY."""
import os
from pathlib import Path
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "videos" / "showcase"
BASE = "https://pub-867733225994464abcdc817244b3315e.r2.dev/"
FILES = ["ROYAL%20RISING.mp4", "ROYAL.mp4", "ROYAL%20(1).mp4", "ROYAL%20RISING%20(1).mp4"]
FFMPEG = os.environ.get("FFMPEG_BINARY") or imageio_ffmpeg.get_ffmpeg_exe()


def optimize(item):
    index, name = item
    with tempfile.TemporaryDirectory(prefix="rr-showcase-") as temporary:
        source = Path(temporary) / "source.mp4"
        print(f"Downloading film {index}", flush=True)
        subprocess.run(["curl", "--fail", "--location", "--silent", "--show-error",
                        "--retry", "3", BASE + name, "--output", str(source)], check=True)
        target = OUTPUT / f"film-{index}.mp4"
        subprocess.run([
            FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", str(source),
            "-map", "0:v:0", "-an", "-vf", "scale=540:-2,fps=24",
            "-c:v", "libx264", "-preset", "medium", "-crf", "25",
            "-maxrate", "1200k", "-bufsize", "2400k", "-pix_fmt", "yuv420p",
            "-g", "48", "-movflags", "+faststart", "-threads", "2", str(target),
        ], check=True)
        subprocess.run([
            FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-ss", "2", "-i", str(target),
            "-frames:v", "1", "-update", "1", "-q:v", "3",
            str(OUTPUT / f"film-{index}.jpg"),
        ], check=True)
        print(f"Film {index}: {source.stat().st_size:,} -> {target.stat().st_size:,} bytes", flush=True)


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(optimize, enumerate(FILES, start=1)))
