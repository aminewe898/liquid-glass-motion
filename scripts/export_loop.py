"""Capture the liquid-glass starter or a page implementing the same contract."""
import argparse
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from urllib.parse import urlencode


def render_frames(args, frames, count):
    from playwright.sync_api import sync_playwright

    numerator, denominator = (1, 1) if args.layout == "square" else (2, 1)
    width = args.width or (1080 if args.layout == "square" else 1200)
    height = width * denominator // numerator
    query = urlencode({"proof": "1", "format": args.layout})
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(channel=args.channel)
        page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
        page.goto(f"{args.page.resolve().as_uri()}?{query}")
        page.wait_for_function(
            "document.body.dataset.ready === 'true' && typeof window.renderPhase === 'function'"
        )
        figure = page.locator("figure")
        if figure.count() != 1:
            raise RuntimeError("The export page must expose exactly one figure")
        for index in range(count):
            page.evaluate("phase => window.renderPhase(phase)", index / count)
            figure.screenshot(path=str(frames / f"{index:05}.png"), scale="css")
        browser.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("page", type=Path)
    parser.add_argument("layout", choices=("square", "wide"))
    parser.add_argument("output", type=Path)
    parser.add_argument("--format", choices=("gif", "video"), default="gif")
    parser.add_argument("--width", type=int)
    parser.add_argument("--duration", type=float, default=12)
    parser.add_argument("--fps", type=float, default=12.5)
    parser.add_argument("--channel", choices=("chrome", "msedge"))
    args = parser.parse_args()
    suffix = ".gif" if args.format == "gif" else ".mp4"
    if args.output.suffix.lower() != suffix:
        parser.error(f"Choose an output path ending in {suffix}")
    if not args.page.is_file():
        parser.error("Choose an existing HTML page")
    if args.duration <= 0 or args.fps <= 0 or (args.width is not None and args.width < 16):
        parser.error("Duration and frame rate must be positive and width must be at least 16")
    count = round(args.duration * args.fps)
    if count < 2:
        parser.error("Choose a duration and frame rate that produce at least two frames")
    if args.format == "gif" and 1000 / args.fps < 20:
        parser.error("Use a GIF frame rate up to 50 fps")
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        parser.error("Install FFmpeg and add it to PATH")

    args.output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix="glass-export-", dir=args.output.parent) as temp:
        frames = Path(temp)
        result = frames / f"result{suffix}"
        render_frames(args, frames, count)
        command = [
            ffmpeg, "-hide_banner", "-loglevel", "error", "-framerate", str(args.fps),
            "-i", str(frames / "%05d.png"),
        ]
        if args.format == "gif":
            command += [
                "-filter_complex",
                "split[a][b];[a]palettegen=stats_mode=full[p];"
                "[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle",
                "-loop", "0",
            ]
        else:
            command += [
                "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            ]
        subprocess.run([*command, str(result)], check=True)
        result.replace(args.output)
    print(f"Exported {count} frames to {args.output}")


if __name__ == "__main__":
    main()
