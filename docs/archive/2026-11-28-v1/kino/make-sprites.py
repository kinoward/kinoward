"""Archived sprite preparation for the original eight transparent frames.

Requires Pillow. Input frames and the three output PNGs are beside this script.
Run in a copy of this directory to keep the archived PNGs intact.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent
FRAMES = sorted(ROOT.glob('frame-*.png'))
CROP = (28, 12, 1508, 1016)  # rider + bike bounding box with a small margin
OUT = ROOT


def palette_png(img: Image.Image, path: Path) -> None:
    img.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(path, 'PNG', optimize=True)
    print(f'{path.relative_to(ROOT)}  {img.width}×{img.height}  {path.stat().st_size / 1024:.0f} KB')


def sprite(frame_width: int, name: str) -> None:
    frames = [Image.open(f).convert('RGBA').crop(CROP) for f in FRAMES]
    height = round(frames[0].height * frame_width / frames[0].width)
    sheet = Image.new('RGBA', (frame_width * len(frames), height))
    for i, frame in enumerate(frames):
        sheet.paste(frame.resize((frame_width, height), Image.LANCZOS), (i * frame_width, 0))
    palette_png(sheet, OUT / name)


if len(FRAMES) != 8:
    raise SystemExit(f'expected 8 frames, found {len(FRAMES)}')
sprite(880, 'sprite-hero.png')
sprite(320, 'sprite-mini.png')
still = Image.open(FRAMES[0]).convert('RGBA').crop(CROP)
palette_png(still.resize((1000, round(still.height * 1000 / still.width)), Image.LANCZOS), OUT / 'still.png')
